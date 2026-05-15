package com.example.omniorderx.service;

import com.example.omniorderx.model.CustomerModel;
import com.example.omniorderx.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CustomerService {

    @Autowired
    private CustomerRepository customerRepository;

    public CustomerModel create(CustomerModel customer) {
        if (customer.getRole() == null) customer.setRole("Customer");
        return customerRepository.save(customer);
    }

    public List<CustomerModel> getAll() {
        return customerRepository.findAll();
    }

    public Optional<CustomerModel> getById(Long id) {
        return customerRepository.findById(id);
    }

    public Optional<CustomerModel> getByEmail(String email) {
        return customerRepository.findByEmail(email);
    }

    public CustomerModel update(Long id, CustomerModel details) {
        CustomerModel customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
        customer.setEmail(details.getEmail());
        customer.setRole(details.getRole());
        customer.setPhone(details.getPhone());
        return customerRepository.save(customer);
    }

    public void delete(Long id) {
        customerRepository.deleteById(id);
    }
}
