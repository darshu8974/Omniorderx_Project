package com.example.omniorderx.model;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;


import jakarta.persistence.*;

@Entity
@Table(name = "fulfillment_task")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class FulfillModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long taskId;

    private Long orderId;

    private Long lineId;

    private Long locationId;

    private String taskType; 

    private String assignedTo;

    private String status; 

}
