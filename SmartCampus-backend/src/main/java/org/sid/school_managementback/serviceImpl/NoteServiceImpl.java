package org.sid.school_managementback.serviceImpl;

import jakarta.transaction.Transactional;
import org.sid.school_managementback.DTO.NoteDto;
import org.sid.school_managementback.DTO.NoteRequestDTO;
import org.sid.school_managementback.Repository.ModuleRepository;
import org.sid.school_managementback.Repository.NoteRepository;
import org.sid.school_managementback.Repository.ProfRepository;
import org.sid.school_managementback.Repository.StudentRepository;
import org.sid.school_managementback.entity.ExamType;
import org.sid.school_managementback.entity.Module;
import org.sid.school_managementback.entity.Note;
import org.sid.school_managementback.entity.Professor;
import org.sid.school_managementback.entity.SessionType;
import org.sid.school_managementback.entity.Student;
import org.sid.school_managementback.mapper.NoteMapper;
import org.sid.school_managementback.service.NoteService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class NoteServiceImpl extends GenericServiceImpl<Note, NoteDto, Long> implements NoteService {

    private static final Logger log = LoggerFactory.getLogger(NoteServiceImpl.class);

    private final NoteRepository noteRepository;
    private final StudentRepository studentRepository;
    private final ModuleRepository moduleRepository;
    private final ProfRepository professorRepository;

    public NoteServiceImpl(
            NoteRepository noteRepository,
            StudentRepository studentRepository,
            ModuleRepository moduleRepository,
            ProfRepository professorRepository,
            NoteMapper noteMapper
    ) {
        super(noteRepository, noteMapper);
        this.noteRepository = noteRepository;
        this.studentRepository = studentRepository;
        this.moduleRepository = moduleRepository;
        this.professorRepository = professorRepository;
    }

    @Transactional
    @Override
    public void saveOrUpdateNotes(NoteRequestDTO noteRequest) {
        Student student = studentRepository.findById(noteRequest.getStudentId()).orElseThrow();
        Module module = moduleRepository.findById(noteRequest.getModuleId()).orElseThrow();

        Note noteCC1 = noteRepository
                .findByStudentAndModuleAndExamType(noteRequest.getStudentId(), noteRequest.getModuleId(), ExamType.CC1)
                .orElseGet(Note::new);
        noteCC1.setEtudiant(student);
        noteCC1.setModule(module);
        noteCC1.setExamType(ExamType.CC1);
        noteCC1.setCc1(noteRequest.getCc1());
        noteRepository.save(noteCC1);

        Note noteCC2 = noteRepository
                .findByStudentAndModuleAndExamType(noteRequest.getStudentId(), noteRequest.getModuleId(), ExamType.CC2)
                .orElseGet(Note::new);
        noteCC2.setEtudiant(student);
        noteCC2.setModule(module);
        noteCC2.setExamType(ExamType.CC2);
        noteCC2.setCc2(noteRequest.getCc2());
        noteRepository.save(noteCC2);
    }

    @Override
    public List<Note> getNotesByModuleAndSessionType(Long moduleId, String sessionType) {
        return noteRepository.findByModuleIdAndSessionType(moduleId, SessionType.valueOf(sessionType));
    }

    @Override
    public List<Note> getNotesByProfessorAndMajorAndSemester(
            Long professorId,
            Long majorId,
            String semester,
            SessionType sessionType
    ) {
        return noteRepository.findByProfessorAndMajorAndSemesterAndSessionType(
                professorId, majorId, semester, sessionType);
    }

    @Transactional
    @Override
    public List<Note> saveMultipleNotes(List<NoteDto> noteDTOs, Long professeurId) {
        if (noteDTOs == null || noteDTOs.isEmpty()) {
            throw new RuntimeException("Aucune note à enregistrer");
        }

        Professor professeur = professorRepository.findById(professeurId)
                .orElseThrow(() -> new RuntimeException("Professeur non trouvé"));

        Long moduleId = noteDTOs.get(0).getModuleId();
        SessionType sessionType = noteDTOs.get(0).getSessionType();
        log.debug("Saving {} notes for professor={}, module={}, session={}", noteDTOs.size(), professeurId, moduleId, sessionType);

        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new RuntimeException("Module non trouvé"));

        if (noteRepository.existsByModuleIdAndSessionType(moduleId, sessionType)) {
            throw new RuntimeException("Les notes pour ce module et cette session existent déjà.");
        }

        List<Note> notes = new ArrayList<>();
        for (NoteDto dto : noteDTOs) {
            if (dto.getEtudiantId() == null) {
                throw new RuntimeException("etudiantId est NULL dans le DTO");
            }

            Student etudiant = studentRepository.findById(dto.getEtudiantId())
                    .orElseThrow(() -> new RuntimeException("Étudiant non trouvé avec ID: " + dto.getEtudiantId()));

            if (noteRepository.existsByEtudiantIdAndModuleIdAndSessionType(dto.getEtudiantId(), moduleId, sessionType)) {
                throw new RuntimeException("Note existe déjà pour l'étudiant: " + etudiant.getLastName());
            }

            Note note = new Note();
            note.setExamType(dto.getExamtype());
            note.setSessionType(sessionType);
            note.setEtudiant(etudiant);
            note.setModule(module);
            note.setProfesseur(professeur);

            if (sessionType == SessionType.NORMAL) {
                handleNormalSession(dto, note);
            } else {
                handleRetakeSession(dto, note);
            }
            notes.add(note);
        }

        return noteRepository.saveAll(notes);
    }

    private void handleNormalSession(NoteDto dto, Note note) {
        note.setCc1(dto.getCc1());
        note.setCc2(dto.getCc2());
        note.setNr(null);

        if (dto.getCc1() != null && dto.getCc2() != null) {
            double moyenne = (dto.getCc1() + dto.getCc2()) / 2;
            note.setMoyenne(moyenne);
            if (moyenne < 5) {
                note.setObservation("Non validé");
            } else if (moyenne < 10) {
                note.setObservation("Rattrapage");
            } else {
                note.setObservation("Validé");
            }
        }
    }

    private void handleRetakeSession(NoteDto dto, Note note) {
        note.setCc1(null);
        note.setCc2(null);
        note.setNr(dto.getNr());

        if (dto.getNr() != null) {
            note.setMoyenne(dto.getNr());
            note.setObservation(dto.getNr() >= 10 ? "Validé (Rattrapage)" : "Non validé (Rattrapage)");
        }
    }

    @Override
    protected void setEntityId(Note entity, Long id) {
        entity.setId(id);
    }
}
