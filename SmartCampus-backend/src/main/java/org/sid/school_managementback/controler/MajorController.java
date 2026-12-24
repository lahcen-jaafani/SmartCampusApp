package org.sid.school_managementback.controler;

import org.sid.school_managementback.DTO.MajorDto;
import org.sid.school_managementback.DTO.MajorStudentCountDTO;
import org.sid.school_managementback.Repository.MajorRepository;
import org.sid.school_managementback.entity.Major;
import org.sid.school_managementback.exception.ErrorResponse;
import org.sid.school_managementback.exception.ResourceNotFoundException;
import org.sid.school_managementback.mapper.MajorMapper;
import org.sid.school_managementback.service.FileStorageService;
import org.sid.school_managementback.service.MajorService;
import org.sid.school_managementback.serviceImpl.MajorServiceImpl;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/majors")
@CrossOrigin(origins = "*")
public class MajorController extends GenericController<MajorDto, Long> {

    private final MajorService majorService;
    private final MajorServiceImpl majorServiceImpl;
    private final MajorRepository majorRepository;
    private final MajorMapper majorMapper;
    private final FileStorageService fileStorageService;

    public MajorController(
            MajorService majorService,
            MajorServiceImpl majorServiceImpl,
            MajorRepository majorRepository,
            MajorMapper majorMapper,
            FileStorageService fileStorageService
    ) {
        super(majorService);
        this.majorService = majorService;
        this.majorServiceImpl = majorServiceImpl;
        this.majorRepository = majorRepository;
        this.majorMapper = majorMapper;
        this.fileStorageService = fileStorageService;
    }

    @PostMapping("/upload")
    public ResponseEntity<MajorDto> createMajorWithPdf(
            @RequestParam("name") String name,
            @RequestParam("contenu") String contenu,
            @RequestParam Long departementId,
            @RequestParam("chefId") Long chefId,
            @RequestParam(value = "file", required = false) MultipartFile file
    ) {
        return ResponseEntity.ok(majorServiceImpl.createMajor(name, contenu, file, departementId, chefId));
    }

    @GetMapping("/by-departement/{departementId}")
    public ResponseEntity<List<MajorDto>> getMajorsByDepartement(@PathVariable Long departementId) {
        return ResponseEntity.ok(majorServiceImpl.getMajorsByDepartementId(departementId));
    }

    @GetMapping("/student-count")
    public List<MajorStudentCountDTO> getStudentCountPerMajor(@RequestParam(required = false) String year) {
        return majorService.getStudentCountPerMajor(year);
    }

    @PostMapping("/{id}/pdf")
    public ResponseEntity<String> uploadPdf(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        try {
            Major major = majorRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Major not found with id: " + id));
            Path stored = fileStorageService.store(file, "pdfs");
            major.setPdfFilename(file.getOriginalFilename());
            major.setPdfPath(stored.toString());
            majorRepository.save(major);
            return ResponseEntity.ok("PDF uploaded successfully.");
        } catch (ResourceNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Upload failed: " + e.getMessage());
        }
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadMajorPdf(@PathVariable Long id) throws IOException {
        Major major = majorService.getEntityById(id);
        if (major.getPdfPath() == null || major.getPdfPath().isBlank()) {
            throw new FileNotFoundException("No PDF attached to major id: " + id);
        }

        Path filePath = Paths.get(major.getPdfPath());
        Resource resource = new UrlResource(filePath.toUri());
        if (!resource.exists() || !resource.isReadable()) {
            throw new FileNotFoundException("File not found: " + major.getPdfPath());
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + major.getPdfFilename() + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(resource);
    }

    @PostMapping("/with-pdf")
    public ResponseEntity<String> uploadMajorWithPdf(
            @RequestPart("major") MajorDto majorDto,
            @RequestPart("pdf") MultipartFile file
    ) {
        try {
            Major major = majorMapper.toEntity(majorDto);
            Path stored = fileStorageService.store(file, "pdfs");
            major.setPdfFilename(file.getOriginalFilename());
            major.setPdfPath(stored.toString());
            majorRepository.save(major);
            return ResponseEntity.ok("Major with PDF uploaded successfully.");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Upload failed: " + e.getMessage());
        }
    }

    @GetMapping("/professor/{professorId}")
    public ResponseEntity<?> getMajorsByProfessor(@PathVariable Long professorId) {
        try {
            return ResponseEntity.ok(majorService.getMajorsByProfessor(professorId));
        } catch (ResourceNotFoundException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ErrorResponse(ex.getMessage(), System.currentTimeMillis()));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("An error occurred while processing your request", System.currentTimeMillis()));
        }
    }
}
