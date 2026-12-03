package com.methum.shopco.repository;

import com.methum.shopco.entity.SizeOption;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SizeOptionRepository extends JpaRepository<SizeOption, Long> {

    List<SizeOption> findAllByOrderBySortOrder();
}
