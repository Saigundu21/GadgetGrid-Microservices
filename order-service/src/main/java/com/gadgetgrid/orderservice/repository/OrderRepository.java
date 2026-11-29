package com.gadgetgrid.orderservice.repository;

import com.gadgetgrid.orderservice.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findAllByUserId(String userId);

    Optional<Order> findByIdAndUserId(Long id, String userId);
}
