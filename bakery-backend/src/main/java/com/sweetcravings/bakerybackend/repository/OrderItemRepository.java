
package com.sweetcravings.bakerybackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sweetcravings.bakerybackend.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

}
