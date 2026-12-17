
package com.sweetcravings.bakerybackend.controller;

import com.sweetcravings.bakerybackend.entity.CartItem;
import com.sweetcravings.bakerybackend.entity.Product;
import com.sweetcravings.bakerybackend.entity.User;
import com.sweetcravings.bakerybackend.repository.CartRepository;
import com.sweetcravings.bakerybackend.repository.ProductRepository;
import com.sweetcravings.bakerybackend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartController(
            CartRepository cartRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentCustomer(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new RuntimeException("Please login first");
        }

        User user = userRepository.findByEmailIgnoreCase(
                authentication.getName()
        ).orElseThrow(() -> new RuntimeException("User not found"));

        if (!"ROLE_CUSTOMER".equals(user.getRole())) {
            throw new RuntimeException("Only customers can use the cart");
        }

        return user;
    }

    private Map<String, Object> convertToResponse(CartItem item) {
        Product product = item.getProduct();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", item.getId());
        response.put("productId", product.getId());
        response.put("name", product.getName());
        response.put("price", product.getPrice());
        response.put("image", product.getImage());
        response.put("quantity", item.getQuantity());

        return response;
    }

    // GET: View customer's cart
    @GetMapping
    public ResponseEntity<?> getCart(Authentication authentication) {
        User customer = getCurrentCustomer(authentication);

        List<Map<String, Object>> cart = cartRepository
                .findByCustomer_Id(customer.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();

        return ResponseEntity.ok(cart);
    }

    // POST: Add product to cart
    @PostMapping("/items")
    public ResponseEntity<?> addToCart(
            @RequestBody Map<String, Integer> request,
            Authentication authentication) {

        User customer = getCurrentCustomer(authentication);

        Integer productId = request.get("productId");
        Integer quantity = request.getOrDefault("quantity", 1);

        if (productId == null || quantity == null || quantity < 1) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid product or quantity"));
        }

        Product product = productRepository.findById(productId.longValue())
                .orElse(null);

        if (product == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Product not found"));
        }

        CartItem item = cartRepository
                .findByCustomer_IdAndProduct_Id(
                        customer.getId(),
                        product.getId()
                )
                .orElseGet(() -> {
                    CartItem newItem = new CartItem();
                    newItem.setCustomer(customer);
                    newItem.setProduct(product);
                    newItem.setQuantity(0);
                    return newItem;
                });

        item.setQuantity(item.getQuantity() + quantity);

        CartItem savedItem = cartRepository.save(item);

        return ResponseEntity.ok(convertToResponse(savedItem));
    }

    // PUT: Update product quantity
    @PutMapping("/items/{productId}")
    public ResponseEntity<?> updateQuantity(
            @PathVariable Long productId,
            @RequestBody Map<String, Integer> request,
            Authentication authentication) {

        User customer = getCurrentCustomer(authentication);

        Integer quantity = request.get("quantity");

        if (quantity == null || quantity < 1) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Quantity must be at least 1"));
        }

        CartItem item = cartRepository
                .findByCustomer_IdAndProduct_Id(
                        customer.getId(),
                        productId
                )
                .orElse(null);

        if (item == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Cart item not found"));
        }

        item.setQuantity(quantity);

        return ResponseEntity.ok(
                convertToResponse(cartRepository.save(item))
        );
    }

    // DELETE: Remove one product
    @DeleteMapping("/items/{productId}")
    public ResponseEntity<?> removeItem(
            @PathVariable Long productId,
            Authentication authentication) {

        User customer = getCurrentCustomer(authentication);

        cartRepository.deleteByCustomer_IdAndProduct_Id(
                customer.getId(),
                productId
        );

        return ResponseEntity.ok(
                Map.of("message", "Item removed from cart")
        );
    }

    // DELETE: Clear entire cart
    @DeleteMapping
    public ResponseEntity<?> clearCart(Authentication authentication) {
        User customer = getCurrentCustomer(authentication);

        cartRepository.deleteByCustomer_Id(customer.getId());

        return ResponseEntity.ok(
                Map.of("message", "Cart cleared successfully")
        );
    }
}
