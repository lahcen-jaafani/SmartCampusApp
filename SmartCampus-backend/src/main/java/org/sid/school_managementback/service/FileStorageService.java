package org.sid.school_managementback.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path rootDir;

    public FileStorageService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.rootDir = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    /**
     * Stores an uploaded file under rootDir/subDir with a UUID filename and sanitized extension.
     * Returns the stored absolute path.
     */
    public Path store(MultipartFile file, String subDir) throws IOException {
        Path targetDir = rootDir.resolve(subDir).normalize();
        if (!targetDir.startsWith(rootDir)) {
            throw new IllegalArgumentException("Invalid storage subdirectory: " + subDir);
        }
        Files.createDirectories(targetDir);

        String fileName = UUID.randomUUID() + extractSafeExtension(file.getOriginalFilename());
        Path destination = targetDir.resolve(fileName);
        Files.copy(file.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);
        return destination;
    }

    /**
     * Stores a file under rootDir/subDir and returns its public /uploads/... URL path.
     */
    public String storeAndGetPublicUrl(MultipartFile file, String subDir) throws IOException {
        Path stored = store(file, subDir);
        return "/uploads/" + subDir + "/" + stored.getFileName();
    }

    private String extractSafeExtension(String originalFilename) {
        if (originalFilename == null || !originalFilename.contains(".")) {
            return "";
        }
        String ext = originalFilename.substring(originalFilename.lastIndexOf('.')).toLowerCase();
        return ext.matches("\\.[a-z0-9]{1,6}") ? ext : "";
    }
}
