package com.example.omniorderx.controller;

import com.example.omniorderx.model.OrderHeaderModel;
import com.example.omniorderx.model.OrderLineModel;
import com.example.omniorderx.model.AddressModel;
import com.example.omniorderx.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    

    @PostMapping("/capture")
    public ResponseEntity<OrderHeaderModel> captureOrder(@RequestBody OrderHeaderModel order) {
        return ResponseEntity.ok(orderService.createOrder(order));
    }

    @GetMapping
    public ResponseEntity<List<OrderHeaderModel>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderHeaderModel> getOrderById(@PathVariable Long id) {
        return orderService.getOrderById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/my-history")
    public ResponseEntity<List<OrderHeaderModel>> getOrdersByCustomer(@RequestParam Long customerId) {
        return ResponseEntity.ok(orderService.getOrdersByCustomer(customerId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<OrderHeaderModel> updateOrder(@PathVariable Long id, @RequestBody OrderHeaderModel order) {
        return ResponseEntity.ok(orderService.updateOrder(id, order));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable Long id) {
        orderService.deleteOrder(id);
        return ResponseEntity.noContent().build();
    }

    

    @GetMapping("/{orderId}/lines")
    public ResponseEntity<List<OrderLineModel>> getOrderLines(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.getLinesByOrderId(orderId));
    }

    @GetMapping("/lines/{lineId}")
    public ResponseEntity<OrderLineModel> getLineById(@PathVariable Long lineId) {
        return orderService.getLineById(lineId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/lines/{lineId}")
    public ResponseEntity<OrderLineModel> updateLine(@PathVariable Long lineId, @RequestBody OrderLineModel line) {
        return ResponseEntity.ok(orderService.updateLine(lineId, line));
    }

    @DeleteMapping("/lines/{lineId}")
    public ResponseEntity<Void> deleteLine(@PathVariable Long lineId) {
        orderService.deleteLine(lineId);
        return ResponseEntity.noContent().build();
    }

    

    @GetMapping("/{orderId}/addresses")
    public ResponseEntity<List<AddressModel>> getAddresses(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.getAddressesByOrderId(orderId));
    }

    @GetMapping("/addresses/{addressId}")
    public ResponseEntity<AddressModel> getAddressById(@PathVariable Long addressId) {
        return orderService.getAddressById(addressId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/addresses/{addressId}")
    public ResponseEntity<AddressModel> updateAddress(@PathVariable Long addressId, @RequestBody AddressModel address) {
        return ResponseEntity.ok(orderService.updateAddress(addressId, address));
    }

    @DeleteMapping("/addresses/{addressId}")
    public ResponseEntity<Void> deleteAddress(@PathVariable Long addressId) {
        orderService.deleteAddress(addressId);
        return ResponseEntity.noContent().build();
    }
}
