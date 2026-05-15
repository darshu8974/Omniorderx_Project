package com.example.omniorderx.controller;

import com.example.omniorderx.model.CSATicket;
import com.example.omniorderx.service.CSATicketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/csa/tickets")
public class CSATicketController {

    @Autowired
    private CSATicketService csaTicketService;

    @PostMapping
    public ResponseEntity<CSATicket> create(@RequestBody CSATicket ticket) {
        return ResponseEntity.ok(csaTicketService.create(ticket));
    }

    @GetMapping
    public ResponseEntity<List<CSATicket>> getAll() {
        return ResponseEntity.ok(csaTicketService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CSATicket> getById(@PathVariable Long id) {
        return csaTicketService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<CSATicket>> getByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(csaTicketService.getByOrderId(orderId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CSATicket> update(@PathVariable Long id, @RequestBody CSATicket ticket) {
        return ResponseEntity.ok(csaTicketService.update(id, ticket));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        csaTicketService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
