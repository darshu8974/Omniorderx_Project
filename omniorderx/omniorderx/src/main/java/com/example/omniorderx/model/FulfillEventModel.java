package com.example.omniorderx.model;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;


import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "fulfillment_event")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class FulfillEventModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long eventId;

    private Long orderId;

    private String eventType; 

    private LocalDateTime eventTime;

    @Column(columnDefinition = "TEXT")
    private String notes;

}
