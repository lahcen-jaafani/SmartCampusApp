package org.sid.school_managementback.serviceImpl;

import org.modelmapper.ModelMapper;
import org.sid.school_managementback.DTO.MajorDto;
import org.sid.school_managementback.DTO.MajorStudentCountDTO;
import org.sid.school_managementback.Repository.DepartementRepository;
import org.sid.school_managementback.Repository.MajorRepository;
import org.sid.school_managementback.Repository.ProfRepository;
import org.sid.school_managementback.entity.Departement;
import org.sid.school_managementback.entity.Major;
import org.sid.school_managementback.entity.Professor;
import org.sid.school_managementback.exception.ResourceNotFoundException;
import org.sid.school_managementback.mapper.MajorMapper;
import org.sid.school_managementback.service.FileStorageService;
import org.sid.school_managementback.service.MajorService;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MajorServiceImpl extends GenericServiceImpl<Major, MajorDto, Long> implements MajorService {

    private final ProfRepository professorRepository;
    private final ModelMapper modelMapper;
    private final MajorRepository majorRepository;
    private final MajorMapper majorMapper;
    private final DepartementRepository departementRepository;
    private final FileStorageService fileStorageService;

    public MajorServiceImpl(
            ProfRepository professorRepository,
            ModelMapper modelMapper,
            MajorRepository majorRepository,
            MajorMapper majorMapper,
            DepartementRepository departementRepository,
            FileStorageService fileStorageService
    ) {
        super(majorRepository, majorMapper);
        this.professorRepository = professorRepository;
        this.modelMapper = modelMapper;
        this.majorRepository = majorRepository;
        this.majorMapper = majorMapper;
        this.departementRepository = departementRepository;
        this.fileStorageService = fileStorageService;
    }

    public MajorDto createMajor(String name, String contenu, MultipartFile file, Long departementId, Long chefId) {
        try {
            Departement departement = departementRepository.findById(departementId)
                    .orElseThrow(() -> new ResourceNotFoundException("Département introuvable avec ID: " + departementId));
            Professor chef = professorRepository.findById(chefId)
                    .orElseThrow(() -> new ResourceNotFoundException("Chef de filière introuvable avec ID: " + chefId));

            Major major = new Major();
            major.setNAME(name);
            major.setContenu(contenu);
            major.setDateCreation(LocalDateTime.now());
            major.setDepartement(departement);
            major.setChef(chef);

            if (file != null && !file.isEmpty()) {
                Path stored = fileStorageService.store(file, "pdfs");
                major.setPdfFilename(file.getOriginalFilename());
                major.setPdfPath(stored.toString());
            }

            return majorMapper.toDto(majorRepository.save(major));
        } catch (IOException e) {
            throw new RuntimeException("Erreur lors du téléchargement du fichier PDF", e);
        }
    }

    @Override
    public List<MajorStudentCountDTO> getStudentCountPerMajor(String year) {
        return majorRepository.countStudentsByMajorAndYear(year);
    }

    @Override
    public Major getEntityById(Long id) {
        return majorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Major not found with id: " + id));
    }

    @Override
    public List<MajorDto> getMajorsByDepartementId(Long departementId) {
        return majorRepository.findByDepartementId(departementId)
                .stream()
                .map(majorMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<MajorDto> getMajorsByProfessor(Long professorId) {
        professorRepository.findById(professorId)
                .orElseThrow(() -> new ResourceNotFoundException("Professor not found with id: " + professorId));

        List<Major> majors = majorRepository.findByProfessorId(professorId);
        if (majors.isEmpty()) {
            return Collections.emptyList();
        }
        return majors.stream()
                .map(major -> modelMapper.map(major, MajorDto.class))
                .collect(Collectors.toList());
    }

    @Override
    protected void setEntityId(Major entity, Long id) {
        entity.setId(id);
    }
}
