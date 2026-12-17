
package com.sweetcravings.bakerybackend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sweetcravings.bakerybackend.entity.Order;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByCustomerEmailIgnoreCaseOrderByDateDesc(String email);

    List<Order> findAllByOrderByDateDesc();
}
