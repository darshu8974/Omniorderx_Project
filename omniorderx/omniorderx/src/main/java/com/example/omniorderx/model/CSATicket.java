package com.example.omniorderx.model;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;


import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "csa_ticket")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CSATicket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long ticketId;

    private Long orderId;

    private String issueType;

    @Column(columnDefinition = "TEXT")
    private String notes;

    private LocalDateTime createdDate;

    private String status;

}
