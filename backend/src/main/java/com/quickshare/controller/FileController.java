package com.quickshare.controller;

import com.quickshare.dto.DownloadResponse;
import com.quickshare.dto.ErrorResponse;
import com.quickshare.dto.UploadRequest;
import com.quickshare.dto.UploadResponse;
import com.quickshare.service.FileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class FileController {
    
    @Autowired
    private FileService fileService;
    
    /**
     * Upload a file
     */
    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestBody UploadRequest request) {
        try {
            UploadResponse response = fileService.uploadFile(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to upload file"));
        }
    }
    
    /**
     * Download a file by code
     */
    @GetMapping("/download/{code}")
    public ResponseEntity<?> downloadFile(@PathVariable String code) {
        try {
            DownloadResponse response = fileService.downloadFile(code);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to download file"));
        }
    }
    
    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "healthy");
        response.put("database", "connected");
        return ResponseEntity.ok(response);
    }
}
