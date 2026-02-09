package com.quickshare.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UploadRequest {
    private String filename;
    private String fileType;
    private Long fileSize;
    private String fileData;
}
