package com.example.omniorderx.model;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;


import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sourcing_decision")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SourcingDecision {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long decisionId;

    private Long orderId;

    private Long lineId;

    private Long selectedLocationId;

    private LocalDateTime decisionDate;

}
