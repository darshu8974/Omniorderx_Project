package com.example.omniorderx.model;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;


import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "return_request")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReturnRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long returnId;

    private Long orderId;

    private Long lineId;

    private String reason;

    private LocalDateTime requestedDate;

    private String status; 

}
