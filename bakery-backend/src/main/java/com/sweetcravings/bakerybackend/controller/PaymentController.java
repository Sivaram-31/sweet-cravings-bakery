
package com.sweetcravings.bakerybackend.controller;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import com.sweetcravings.bakerybackend.entity.Order;
import com.sweetcravings.bakerybackend.entity.OrderItem;
import com.sweetcravings.bakerybackend.entity.Product;
import com.sweetcravings.bakerybackend.repository.OrderRepository;
import com.sweetcravings.bakerybackend.repository.ProductRepository;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public PaymentController(
            ProductRepository productRepository,
            OrderRepository orderRepository) {
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
    }

    // Create Razorpay order
    @PostMapping("/create-order")
    public ResponseEntity<?> createPaymentOrder(
            @RequestBody Map<String, Object> request,
            Authentication authentication) {

        try {
            if (authentication == null) {
                return ResponseEntity.status(401)
                        .body(Map.of("message", "Please login first"));
            }

            List<Map<String, Object>> items =
                    (List<Map<String, Object>>) request.get("items");

            if (items == null || items.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Cart is empty"));
            }

            BigDecimal total = calculateTotal(items);

            long amountInPaise = total
                    .movePointRight(2)
                    .longValueExact();

            if (amountInPaise < 100) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Minimum payment is ₹1"));
            }

            RazorpayClient client =
                    new RazorpayClient(keyId, keySecret);

            JSONObject options = new JSONObject();
            options.put("amount", amountInPaise);
            options.put("currency", "INR");
            options.put("receipt", "bakery_" + System.currentTimeMillis());

            com.razorpay.Order razorpayOrder =
                    client.orders.create(options);

            Map<String, Object> response = new LinkedHashMap<>();
            response.put("keyId", keyId);
            response.put("razorpayOrderId", razorpayOrder.get("id"));
            response.put("amount", amountInPaise);
            response.put("currency", "INR");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Unable to create payment order"));
        }
    }

    // Verify payment and save bakery order
    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(
            @RequestBody Map<String, Object> request,
            Authentication authentication) {

        try {
            if (authentication == null) {
                return ResponseEntity.status(401)
                        .body(Map.of("message", "Please login first"));
            }

            String razorpayOrderId =
                    (String) request.get("razorpay_order_id");

            String razorpayPaymentId =
                    (String) request.get("razorpay_payment_id");

            String razorpaySignature =
                    (String) request.get("razorpay_signature");

            JSONObject signatureData = new JSONObject();
            signatureData.put("razorpay_order_id", razorpayOrderId);
            signatureData.put("razorpay_payment_id", razorpayPaymentId);
            signatureData.put("razorpay_signature", razorpaySignature);

            boolean valid = Utils.verifyPaymentSignature(
                    signatureData, keySecret
            );

            if (!valid) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Invalid payment signature"));
            }

            RazorpayClient client =
                    new RazorpayClient(keyId, keySecret);

            com.razorpay.Order razorpayOrder =
                    client.orders.fetch(razorpayOrderId);

            com.razorpay.Payment payment =
                    client.payments.fetch(razorpayPaymentId);

            if (!razorpayOrderId.equals(payment.get("order_id")) ||
                    !"captured".equals(payment.get("status"))) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Payment is not captured"));
            }

            List<Map<String, Object>> items =
                    (List<Map<String, Object>>) request.get("items");

            if (items == null || items.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Cart is empty"));
            }

            BigDecimal total = calculateTotal(items);

            long expectedAmount = total
                    .movePointRight(2)
                    .longValueExact();

            long paidAmount = ((Number) payment.get("amount")).longValue();

            if (paidAmount != expectedAmount ||
                    ((Number) razorpayOrder.get("amount")).longValue()
                            != expectedAmount) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Payment amount mismatch"));
            }

            Map<String, Object> customerData =
                    (Map<String, Object>) request.get("customer");

            if (customerData == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Delivery details are required"));
            }

            Order order = new Order();

            Order.CustomerDetails customer =
                    new Order.CustomerDetails();

            customer.setName((String) customerData.get("name"));
            customer.setPhone((String) customerData.get("phone"));
            customer.setAddress((String) customerData.get("address"));
            customer.setInstructions(
                    (String) customerData.get("instructions")
            );
            customer.setEmail(authentication.getName());

            order.setCustomer(customer);

            List<OrderItem> orderItems = new ArrayList<>();

            for (Map<String, Object> itemData : items) {

                Long productId =
                        ((Number) itemData.get("productId")).longValue();

                Integer quantity =
                        ((Number) itemData.get("quantity")).intValue();

                if (quantity < 1) {
                    return ResponseEntity.badRequest()
                            .body(Map.of("message", "Invalid quantity"));
                }

                Product product = productRepository.findById(productId)
                        .orElseThrow(() ->
                                new RuntimeException("Product not found"));

                OrderItem orderItem = new OrderItem();
                orderItem.setProductId(productId);
                orderItem.setName(product.getName());
                orderItem.setPrice(
                        BigDecimal.valueOf(product.getPrice())
                );
                orderItem.setQuantity(quantity);
                orderItem.setImage(product.getImage());
                orderItem.setOrder(order);

                orderItems.add(orderItem);
            }

            order.setItems(orderItems);
            order.setTotal(total);
            order.setStatus("Pending");
            order.setPaymentOrderId(razorpayOrderId);
            order.setPaymentId(razorpayPaymentId);
            order.setPaymentStatus("Paid");

            Order savedOrder = orderRepository.save(order);

            return ResponseEntity.ok(Map.of(
                    "message", "Payment successful and order placed",
                    "orderId", savedOrder.getId(),
                    "paymentStatus", savedOrder.getPaymentStatus()
            ));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Payment verification failed"));
        }
    }

    private BigDecimal calculateTotal(
            List<Map<String, Object>> items) {

        BigDecimal total = BigDecimal.ZERO;

        for (Map<String, Object> item : items) {

            Long productId =
                    ((Number) item.get("productId")).longValue();

            Integer quantity =
                    ((Number) item.get("quantity")).intValue();

            if (quantity < 1) {
                throw new IllegalArgumentException("Invalid quantity");
            }

            Product product = productRepository.findById(productId)
                    .orElseThrow(() ->
                            new RuntimeException("Product not found"));

            BigDecimal price =
                    BigDecimal.valueOf(product.getPrice());

            total = total.add(
                    price.multiply(BigDecimal.valueOf(quantity))
            );
        }

        return total;
    }
}
