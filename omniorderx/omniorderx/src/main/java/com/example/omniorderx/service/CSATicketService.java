package com.example.omniorderx.service;

import com.example.omniorderx.model.CSATicket;
import com.example.omniorderx.repository.CSATicketRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class CSATicketService {

    @Autowired
    private CSATicketRepository csaTicketRepository;

    public CSATicket create(CSATicket ticket) {
        if (ticket.getCreatedDate() == null) ticket.setCreatedDate(LocalDateTime.now());
        if (ticket.getStatus() == null) ticket.setStatus("Open");
        return csaTicketRepository.save(ticket);
    }

    public List<CSATicket> getAll() {
        return csaTicketRepository.findAll();
    }

    public Optional<CSATicket> getById(Long id) {
        return csaTicketRepository.findById(id);
    }

    public List<CSATicket> getByOrderId(Long orderId) {
        return csaTicketRepository.findByOrderId(orderId);
    }

    public CSATicket update(Long id, CSATicket details) {
        CSATicket ticket = csaTicketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("CSATicket not found with id: " + id));
        ticket.setOrderId(details.getOrderId());
        ticket.setIssueType(details.getIssueType());
        ticket.setNotes(details.getNotes());
        ticket.setStatus(details.getStatus());
        return csaTicketRepository.save(ticket);
    }

    public void delete(Long id) {
        csaTicketRepository.deleteById(id);
    }
}
