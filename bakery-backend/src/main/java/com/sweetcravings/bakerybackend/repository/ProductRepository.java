package com.sweetcravings.bakerybackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sweetcravings.bakerybackend.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

}