package com.example.omniorderx.model;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;


import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "tracking_event")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TrackingEventModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long trackId;

    @ManyToOne
    @JoinColumn(name = "shipment_id")
    @JsonIgnore
    private ShipmentModel shipment;

    private String eventType; 

    private LocalDateTime eventTime;

    private String location;

    @Column(columnDefinition = "TEXT")
    private String remarks;

}
