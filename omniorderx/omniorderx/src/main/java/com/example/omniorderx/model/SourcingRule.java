package com.example.omniorderx.model;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;


import jakarta.persistence.*;

@Entity
@Table(name = "sourcing_rule")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SourcingRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long ruleId;

    private Integer priority;

    @Column(columnDefinition = "TEXT")
    private String criteriaJson; 

    private String strategy; 

    private String status;

}
