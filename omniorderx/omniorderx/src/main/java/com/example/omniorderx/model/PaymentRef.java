package com.example.omniorderx.model;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;


import jakarta.persistence.*;

@Entity
@Table(name = "payment_ref")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentRef {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long paymentRefId;

    private Long orderId;

    private Double amount;

    private String mode;

    private String authCode;

    private String status;

}
