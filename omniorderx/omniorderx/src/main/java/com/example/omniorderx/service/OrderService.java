package com.example.omniorderx.service;

import com.example.omniorderx.model.NotificationModel;
import com.example.omniorderx.model.OrderHeaderModel;
import com.example.omniorderx.model.OrderLineModel;
import com.example.omniorderx.model.AddressModel;
import com.example.omniorderx.repository.OrderHeaderRepo;
import com.example.omniorderx.repository.OrderLineRepo;
import com.example.omniorderx.repository.AddressRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class OrderService {

    @Autowired
    private OrderHeaderRepo orderHeaderRepo;

    @Autowired
    private OrderLineRepo orderLineRepo;

    @Autowired
    private AddressRepo addressRepo;

    @Autowired
    private NotificationService notificationService;



    public OrderHeaderModel createOrder(OrderHeaderModel order) {
        order.setOrderDate(LocalDateTime.now());
        if (order.getStatus() == null) order.setStatus("Created");
        if (order.getPaymentStatus() == null) order.setPaymentStatus("Pending");


        if (order.getOrderLines() != null) {
            for (OrderLineModel line : order.getOrderLines()) {
                line.setOrderHeader(order);
                if (line.getStatus() == null) line.setStatus("Pending");
                if (line.getLineAmount() == null && line.getUnitPrice() != null && line.getQuantity() != null) {
                    line.setLineAmount(line.getUnitPrice() * line.getQuantity());
                }
            }
        }


        if (order.getAddresses() != null) {
            for (AddressModel addr : order.getAddresses()) {
                addr.setOrderHeader(order);
            }
        }

        OrderHeaderModel saved = orderHeaderRepo.save(order);

        // Auto-create a notification for every new order
        NotificationModel notification = new NotificationModel();
        notification.setOrderId(saved.getOrderId());
        notification.setUserId(saved.getCustomerId() != null ? saved.getCustomerId() : 0L);
        notification.setCategory("Order");
        notification.setStatus("Unread");
        notification.setCreatedDate(LocalDateTime.now());
        notification.setMessage(String.format(
            "New order #%d has been created for customer #%d via %s channel. Status: %s | Payment: %s | Total: $%.2f",
            saved.getOrderId(),
            saved.getCustomerId() != null ? saved.getCustomerId() : 0L,
            saved.getChannel() != null ? saved.getChannel() : "N/A",
            saved.getStatus(),
            saved.getPaymentStatus(),
            saved.getTotalAmount() != null ? saved.getTotalAmount() : 0.0
        ));
        notificationService.create(notification);

        return saved;
    }

    public List<OrderHeaderModel> getAllOrders() {
        return orderHeaderRepo.findAll();
    }

    public Optional<OrderHeaderModel> getOrderById(Long id) {
        return orderHeaderRepo.findById(id);
    }

    public List<OrderHeaderModel> getOrdersByCustomer(Long customerId) {
        return orderHeaderRepo.findByCustomerId(customerId);
    }

    public OrderHeaderModel updateOrder(Long id, OrderHeaderModel orderDetails) {
        OrderHeaderModel order = orderHeaderRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        order.setCustomerId(orderDetails.getCustomerId());
        order.setChannel(orderDetails.getChannel());
        order.setTotalAmount(orderDetails.getTotalAmount());
        order.setPaymentStatus(orderDetails.getPaymentStatus());
        order.setFulfillmentType(orderDetails.getFulfillmentType());
        order.setStatus(orderDetails.getStatus());
        return orderHeaderRepo.save(order);
    }

    public void deleteOrder(Long id) {
        orderHeaderRepo.deleteById(id);
    }

    

    public List<OrderLineModel> getLinesByOrderId(Long orderId) {
        return orderLineRepo.findByOrderHeader_OrderId(orderId);
    }

    public Optional<OrderLineModel> getLineById(Long lineId) {
        return orderLineRepo.findById(lineId);
    }

    public OrderLineModel updateLine(Long lineId, OrderLineModel lineDetails) {
        OrderLineModel line = orderLineRepo.findById(lineId)
                .orElseThrow(() -> new RuntimeException("OrderLine not found with id: " + lineId));
        line.setSku(lineDetails.getSku());
        line.setQuantity(lineDetails.getQuantity());
        line.setUnitPrice(lineDetails.getUnitPrice());
        line.setLineAmount(lineDetails.getLineAmount());
        line.setStatus(lineDetails.getStatus());
        return orderLineRepo.save(line);
    }

    public void deleteLine(Long lineId) {
        orderLineRepo.deleteById(lineId);
    }

    

    public List<AddressModel> getAddressesByOrderId(Long orderId) {
        return addressRepo.findByOrderHeader_OrderId(orderId);
    }

    public Optional<AddressModel> getAddressById(Long addressId) {
        return addressRepo.findById(addressId);
    }

    public AddressModel updateAddress(Long addressId, AddressModel addressDetails) {
        AddressModel address = addressRepo.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found with id: " + addressId));
        address.setType(addressDetails.getType());
        address.setAddressJson(addressDetails.getAddressJson());
        return addressRepo.save(address);
    }

    public void deleteAddress(Long addressId) {
        addressRepo.deleteById(addressId);
    }
}
