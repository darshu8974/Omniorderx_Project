package com.example.omniorderx.model;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;


import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "refund_ref")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RefundRef {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long refundId;

    private Long returnId;

    private Double refundAmount;

    private LocalDateTime refundDate;

    private String status; 

}
