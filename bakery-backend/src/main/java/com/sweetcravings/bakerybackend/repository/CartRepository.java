
package com.sweetcravings.bakerybackend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import com.sweetcravings.bakerybackend.entity.CartItem;

public interface CartRepository extends JpaRepository<CartItem, Long> {

    List<CartItem> findByCustomer_Id(Long customerId);

    Optional<CartItem> findByCustomer_IdAndProduct_Id(
            Long customerId,
            Long productId
    );

    @Transactional
    void deleteByCustomer_IdAndProduct_Id(
            Long customerId,
            Long productId
    );

    @Transactional
    void deleteByCustomer_Id(Long customerId);
}
