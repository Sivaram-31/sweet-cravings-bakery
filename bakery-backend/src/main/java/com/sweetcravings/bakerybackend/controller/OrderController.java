
package com.sweetcravings.bakerybackend.controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.sweetcravings.bakerybackend.entity.Order;
import com.sweetcravings.bakerybackend.entity.OrderItem;
import com.sweetcravings.bakerybackend.entity.Product;
import com.sweetcravings.bakerybackend.repository.OrderRepository;
import com.sweetcravings.bakerybackend.repository.ProductRepository;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173")
public class OrderController {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderController(
            OrderRepository orderRepository,
            ProductRepository productRepository) {

        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    // Check whether the logged-in user is an admin
    private boolean isAdmin(Authentication authentication) {
        return authentication != null &&
                authentication.getAuthorities().stream()
                        .anyMatch(authority ->
                                authority.getAuthority().equals("ROLE_ADMIN"));
    }

    // Get orders
    @GetMapping
    public ResponseEntity<?> getOrders(
            @RequestParam(required = false) String email,
            Authentication authentication) {

        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please log in.");
        }

        // Admin can view all orders
        if (isAdmin(authentication)) {
            if (email == null || email.isBlank()) {
                return ResponseEntity.ok(
                        orderRepository.findAllByOrderByDateDesc()
                );
            }

            return ResponseEntity.ok(
                    orderRepository.findByCustomerEmailIgnoreCaseOrderByDateDesc(email)
            );
        }

        // Customer must provide their own email
        if (email == null || email.isBlank()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You cannot access all customer orders.");
        }

        // Prevent access to another customer's orders
        if (!authentication.getName().equalsIgnoreCase(email)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You cannot access another customer's orders.");
        }

        return ResponseEntity.ok(
                orderRepository.findByCustomerEmailIgnoreCaseOrderByDateDesc(
                        authentication.getName()
                )
        );
    }

    // Get a specific order
    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderById(
            @PathVariable Long id,
            Authentication authentication) {

        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Optional<Order> optionalOrder = orderRepository.findById(id);

        if (optionalOrder.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Order order = optionalOrder.get();

        // Admin can view any order
        if (isAdmin(authentication)) {
            return ResponseEntity.ok(order);
        }

        // Customer can only view their own order
        if (!authentication.getName().equalsIgnoreCase(
                order.getCustomer().getEmail())) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You cannot access this order.");
        }

        return ResponseEntity.ok(order);
    }

    // Create order using authenticated customer's email
    @PostMapping
    public ResponseEntity<?> createOrder(
            @RequestBody Order order,
            Authentication authentication) {

        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please log in before placing an order.");
        }

        if (order.getCustomer() == null ||
                order.getItems() == null ||
                order.getItems().isEmpty()) {

            return ResponseEntity.badRequest()
                    .body("Customer details and order items are required.");
        }

        // Never trust the email sent by the frontend
        order.getCustomer().setEmail(authentication.getName());

        BigDecimal total = BigDecimal.ZERO;

        for (OrderItem item : order.getItems()) {

            if (item.getProductId() == null ||
                    item.getQuantity() == null ||
                    item.getQuantity() <= 0) {

                return ResponseEntity.badRequest()
                        .body("Valid product ID and quantity are required.");
            }

            Product product = productRepository
                    .findById(item.getProductId())
                    .orElse(null);

            if (product == null) {
                return ResponseEntity.badRequest()
                        .body("Product not found: " + item.getProductId());
            }

            BigDecimal price = BigDecimal.valueOf(product.getPrice());

            item.setName(product.getName());
            item.setPrice(price);
            item.setImage(product.getImage());
            item.setOrder(order);

            total = total.add(
                    price.multiply(BigDecimal.valueOf(item.getQuantity()))
            );
        }

        order.setTotal(total);
        order.setStatus("Pending");
        order.setDate(null);

        Order savedOrder = orderRepository.save(order);

        return ResponseEntity.ok(savedOrder);
    }

    // Only admin can update order status
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only admins can update order status.");
        }

        Optional<Order> optionalOrder = orderRepository.findById(id);

        if (optionalOrder.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        String status = request.get("status");

        if (status == null || status.isBlank()) {
            return ResponseEntity.badRequest()
                    .body("Status is required.");
        }

        Order order = optionalOrder.get();
        order.setStatus(status);

        return ResponseEntity.ok(orderRepository.save(order));
    }

    // Only admin can delete orders
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOrder(
            @PathVariable Long id,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only admins can delete orders.");
        }

        if (!orderRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        orderRepository.deleteById(id);

        return ResponseEntity.noContent().build();
    }
}
