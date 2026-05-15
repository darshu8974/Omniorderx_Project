package com.example.omniorderx.model;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;


import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "oms_report")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long reportId;

    private String scope; 

    @Column(columnDefinition = "TEXT")
    private String metrics; 

    private LocalDateTime generatedDate;

}
