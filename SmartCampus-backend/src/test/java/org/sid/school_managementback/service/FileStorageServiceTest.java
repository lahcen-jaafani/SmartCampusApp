package org.sid.school_managementback.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

class FileStorageServiceTest {

    @Test
    void storesFileWithSanitizedExtensionAndRejectsTraversal(@TempDir Path tempDir) throws Exception {
        FileStorageService storage = new FileStorageService(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile("file", "../../evil.PNG", "image/png", "img".getBytes());

        String url = storage.storeAndGetPublicUrl(file, "posts");
        assertTrue(url.startsWith("/uploads/posts/"));
        assertTrue(url.endsWith(".png"));

        Path saved = tempDir.resolve("posts").resolve(url.substring("/uploads/posts/".length()));
        assertTrue(Files.exists(saved));

        assertThrows(IllegalArgumentException.class, () -> storage.store(file, "../escape"));
    }
}
