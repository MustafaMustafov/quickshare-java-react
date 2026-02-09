package com.quickshare.service;

import com.quickshare.dto.DownloadResponse;
import com.quickshare.dto.UploadRequest;
import com.quickshare.dto.UploadResponse;
import com.quickshare.model.FileEntity;
import com.quickshare.repository.FileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Random;

@Service
public class FileService {
    
    @Autowired
    private FileRepository fileRepository;
    
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    
    /**
     * Generate a unique 6-digit code
     */
    private String generateUniqueCode() {
        Random random = new Random();
        String code;
        do {
            code = String.format("%06d", random.nextInt(1000000));
        } while (fileRepository.existsByCode(code));
        return code;
    }
    
    /**
     * Upload a file and return a unique code
     */
    @Transactional
    public UploadResponse uploadFile(UploadRequest request) {
        // Validate file size
        if (request.getFileSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File size exceeds 5MB limit");
        }
        
        // Generate unique code
        String code = generateUniqueCode();
        
        // Create and save file entity
        FileEntity fileEntity = new FileEntity();
        fileEntity.setCode(code);
        fileEntity.setFilename(request.getFilename());
        fileEntity.setFileType(request.getFileType());
        fileEntity.setFileSize(request.getFileSize());
        fileEntity.setFileData(request.getFileData());
        fileEntity.setDownloaded(false);
        
        fileRepository.save(fileEntity);
        
        return new UploadResponse(true, code);
    }
    
    /**
     * Download a file by code and delete it after retrieval
     */
    @Transactional
    public DownloadResponse downloadFile(String code) {
        FileEntity fileEntity = fileRepository.findByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("File not found or already downloaded"));
        
        if (fileEntity.getDownloaded()) {
            throw new IllegalArgumentException("File has already been downloaded");
        }
        
        // Create response
        DownloadResponse response = new DownloadResponse(
                true,
                fileEntity.getFilename(),
                fileEntity.getFileType(),
                fileEntity.getFileSize(),
                fileEntity.getFileData()
        );
        
        // Delete file after download
        fileRepository.delete(fileEntity);
        
        return response;
    }
}
