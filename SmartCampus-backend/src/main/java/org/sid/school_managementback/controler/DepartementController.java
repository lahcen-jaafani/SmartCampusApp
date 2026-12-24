package org.sid.school_managementback.controler;

import jakarta.validation.Valid;
import org.sid.school_managementback.DTO.DepartementDTO;
import org.sid.school_managementback.service.DepartementService;
import org.sid.school_managementback.service.FileStorageService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/departments")
@CrossOrigin(origins = "*")
public class DepartementController extends GenericController<DepartementDTO, Long> {

    private final DepartementService depService;
    private final FileStorageService fileStorageService;

    public DepartementController(DepartementService depService, FileStorageService fileStorageService) {
        super(depService);
        this.depService = depService;
        this.fileStorageService = fileStorageService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DepartementDTO> createDepartement(
            @RequestPart("post") @Valid DepartementDTO dto,
            @RequestPart(value = "image", required = false) MultipartFile imageFile
    ) throws IOException {
        if (imageFile != null && !imageFile.isEmpty()) {
            dto.setImageUrl(fileStorageService.storeAndGetPublicUrl(imageFile, "posts"));
        }
        return ResponseEntity.ok(depService.save(dto));
    }
}
