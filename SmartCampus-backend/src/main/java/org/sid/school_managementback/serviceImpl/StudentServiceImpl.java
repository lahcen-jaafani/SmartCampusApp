package org.sid.school_managementback.serviceImpl;

import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.modelmapper.ModelMapper;
import org.sid.school_managementback.DTO.NoteDto;
import org.sid.school_managementback.DTO.StudentDto;
import org.sid.school_managementback.DTO.StudentWithNotesDTO;
import org.sid.school_managementback.Repository.MajorRepository;
import org.sid.school_managementback.Repository.StudentRepository;
import org.sid.school_managementback.entity.Major;
import org.sid.school_managementback.entity.RoleName;
import org.sid.school_managementback.entity.SessionType;
import org.sid.school_managementback.entity.Student;
import org.sid.school_managementback.mapper.StudentMapper;
import org.sid.school_managementback.service.EmailService;
import org.sid.school_managementback.service.StudentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

@Service
public class StudentServiceImpl extends GenericServiceImpl<Student, StudentDto, Long> implements StudentService {

    private static final Logger log = LoggerFactory.getLogger(StudentServiceImpl.class);
    private static final SecureRandom RANDOM = new SecureRandom();

    private final StudentRepository studentRepository;
    private final MajorRepository majorRepository;
    private final StudentMapper studentMapper;
    private final BCryptPasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final ModelMapper modelMapper;
    private final String frontendUrl;

    // ponytail: single-process import progress counter; move to per-job map if concurrent imports are needed
    private final AtomicInteger importProgress = new AtomicInteger(0);
    private volatile int totalRows = 0;

    public StudentServiceImpl(
            StudentRepository studentRepository,
            MajorRepository majorRepository,
            StudentMapper studentMapper,
            BCryptPasswordEncoder passwordEncoder,
            EmailService emailService,
            ModelMapper modelMapper,
            @Value("${app.frontend.url:http://localhost:4200}") String frontendUrl
    ) {
        super(studentRepository, studentMapper);
        this.studentRepository = studentRepository;
        this.majorRepository = majorRepository;
        this.studentMapper = studentMapper;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.modelMapper = modelMapper;
        this.frontendUrl = frontendUrl;
    }

    @Override
    public List<StudentDto> getStudentsByYearMajorNiveau(String year, Long majorId, String niveau) {
        return studentRepository.findByYearAndMajorAndNiveau(year, majorId, niveau)
                .stream()
                .map(studentMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    protected void setEntityId(Student entity, Long id) {
        entity.setId(id);
    }

    @Override
    public List<StudentWithNotesDTO> getStudentsWithNotesByCriteria(
            Long majorId, String semester, String anneeUniversitaire,
            Long moduleId, SessionType sessionType) {
        List<Student> students = studentRepository.findStudentsWithNotesByCriteria(
                majorId, semester, anneeUniversitaire, moduleId, sessionType);
        return mapStudentsWithFilteredNotes(students, moduleId, sessionType);
    }

    @Override
    public List<StudentWithNotesDTO> getStudentsWithNotesByCriteria2(
            Long majorId, String semester, String anneeUniversitaire,
            Long moduleId, SessionType sessionType, Long etudiantId) {
        List<Student> students = studentRepository.findStudentsWithNotesByCriteria2(
                majorId, semester, anneeUniversitaire, moduleId, sessionType, etudiantId);
        return mapStudentsWithFilteredNotes(students, moduleId, sessionType);
    }

    private List<StudentWithNotesDTO> mapStudentsWithFilteredNotes(
            List<Student> students, Long moduleId, SessionType sessionType) {
        return students.stream()
                .map(student -> {
                    StudentWithNotesDTO dto = modelMapper.map(student, StudentWithNotesDTO.class);
                    if (student.getMajor() != null) {
                        dto.setMajorId(student.getMajor().getId());
                        dto.setMajorName(student.getMajor().getNAME());
                    }
                    List<NoteDto> filteredNotes = student.getNotes() == null ? List.of() : student.getNotes().stream()
                            .filter(note -> moduleId == null || (note.getModule() != null && moduleId.equals(note.getModule().getId())))
                            .filter(note -> sessionType == null || sessionType == note.getSessionType())
                            .map(note -> modelMapper.map(note, NoteDto.class))
                            .collect(Collectors.toList());
                    dto.setNotes(filteredNotes);
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public StudentDto save(StudentDto dto) {
        if (dto.getPassword() != null) {
            dto.setPassword(passwordEncoder.encode(dto.getPassword()));
        }
        return super.save(dto);
    }

    @Override
    public StudentDto update(Long id, StudentDto dto) {
        if (dto.getPassword() != null) {
            dto.setPassword(passwordEncoder.encode(dto.getPassword()));
        }
        return super.update(id, dto);
    }

    @Override
    public List<Student> getStudentsByModule(Long moduleId) {
        return studentRepository.findByModuleId(moduleId);
    }

    @Override
    public List<StudentDto> getStudentsByMajorAndSemester(Long majorId, String semester) {
        return studentRepository.findByMajorAndModuleSemester(majorId, semester)
                .stream()
                .map(studentMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public List<StudentDto> importStudentsFromExcel(MultipartFile file) throws Exception {
        List<StudentDto> importedStudents = new ArrayList<>();
        DataFormatter formatter = new DataFormatter();
        resetProgress();

        try (Workbook workbook = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);
            int lastRow = sheet.getLastRowNum();
            this.totalRows = lastRow;

            for (int i = 1; i <= lastRow; i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;

                String firstName = cellText(formatter, row, 0, "");
                String lastName = cellText(formatter, row, 1, "");
                String email = cellText(formatter, row, 2, "");
                if (firstName.isEmpty() || lastName.isEmpty() || email.isEmpty() || studentRepository.existsByEmail(email)) {
                    continue;
                }

                try {
                    String rawPassword = "Pass" + (RANDOM.nextInt(9000) + 1000) + "2025";
                    Student student = buildStudentFromRow(formatter, row, firstName, lastName, email, rawPassword);
                    Student saved = studentRepository.save(student);
                    importedStudents.add(studentMapper.toDto(saved));
                    sendWelcomeEmail(email, firstName, lastName, rawPassword);
                    importProgress.set((int) (((double) i / lastRow) * 100));
                } catch (Exception e) {
                    log.warn("Failed to import row {}: {}", i, e.getMessage());
                }
            }
        }
        return importedStudents;
    }

    private Student buildStudentFromRow(
            DataFormatter formatter, Row row, String firstName, String lastName, String email, String rawPassword) {
        Student student = new Student();
        student.setFirstName(firstName);
        student.setLastName(lastName);
        student.setEmail(email);
        student.setPhoneNumber(cellText(formatter, row, 3, ""));
        student.setCne(cellText(formatter, row, 4, ""));
        student.setNiveauScolaire(cellText(formatter, row, 5, "1ère année"));
        student.setAnneeUniversitaire(cellText(formatter, row, 6, ""));
        student.setSemester(cellText(formatter, row, 7, "Semestre 1"));
        student.setPassword(passwordEncoder.encode(rawPassword));

        String roleStr = cellText(formatter, row, 8, "STUDENT");
        student.setRole(roleStr.equalsIgnoreCase("ADMINISTRATOR") ? RoleName.ADMINISTRATOR : RoleName.STUDENT);

        String majorName = cellText(formatter, row, 9, "");
        if (!majorName.isEmpty()) {
            Major major = majorRepository.findByName(majorName);
            if (major != null) {
                student.setMajor(major);
            }
        }

        String photoUrl = cellText(formatter, row, 10, "");
        if (!photoUrl.isEmpty()) {
            student.setPhotoUrl(photoUrl);
        }
        return student;
    }

    private String cellText(DataFormatter formatter, Row row, int index, String fallback) {
        if (row.getCell(index) == null) return fallback;
        String value = formatter.formatCellValue(row.getCell(index)).trim();
        return value.isEmpty() ? fallback : value;
    }

    private void sendWelcomeEmail(String email, String firstName, String lastName, String rawPassword) {
        try {
            emailService.sendEmail(
                    email,
                    "Votre compte SmartCampus",
                    "Bonjour " + firstName + " " + lastName + ",\n\n"
                            + "Votre compte a été créé avec succès.\n\n"
                            + "Identifiant (email) : " + email + "\n"
                            + "Mot de passe : " + rawPassword + "\n\n"
                            + "Connectez-vous sur : " + frontendUrl + "/ui-components/login"
            );
        } catch (Exception e) {
            log.warn("Failed to send welcome email to {}: {}", email, e.getMessage());
        }
    }

    public int getImportProgress() {
        return importProgress.get();
    }

    public void resetProgress() {
        importProgress.set(0);
        totalRows = 0;
    }

    public int getTotalRows() {
        return totalRows;
    }
}
