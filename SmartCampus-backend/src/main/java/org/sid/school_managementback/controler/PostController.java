package org.sid.school_managementback.controler;

import jakarta.validation.Valid;
import org.sid.school_managementback.DTO.PostDto;
import org.sid.school_managementback.service.FileStorageService;
import org.sid.school_managementback.service.PostService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/posts")
@CrossOrigin(origins = "*")
public class PostController extends GenericController<PostDto, Long> {

    private final PostService postService;
    private final FileStorageService fileStorageService;

    public PostController(PostService postService, FileStorageService fileStorageService) {
        super(postService);
        this.postService = postService;
        this.fileStorageService = fileStorageService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PostDto> createPost(
            @RequestPart("post") @Valid PostDto postDto,
            @RequestPart("image") MultipartFile imageFile
    ) throws IOException {
        if (imageFile != null && !imageFile.isEmpty()) {
            postDto.setImageUrl(fileStorageService.storeAndGetPublicUrl(imageFile, "posts"));
        }
        return ResponseEntity.ok(postService.save(postDto));
    }

    @PatchMapping("/{id}/pin")
    public ResponseEntity<PostDto> togglePin(@PathVariable Long id) {
        PostDto post = postService.findById(id);
        post.setPinned(!post.isPinned());
        return ResponseEntity.ok(postService.update(id, post));
    }
}
