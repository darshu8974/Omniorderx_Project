package com.example.omniorderx.model;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;


import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "business_rule")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BusinessRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long ruleId;

    private String name;

    @Column(columnDefinition = "TEXT")
    private String configJson;

    private LocalDateTime effectiveFrom;

    private LocalDateTime effectiveTo;

    private String status;

}
