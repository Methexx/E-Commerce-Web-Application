package com.methum.shopco.repository;

import com.methum.shopco.entity.ColorOption;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ColorOptionRepository extends JpaRepository<ColorOption, Long> {

    List<ColorOption> findAllByOrderBySortOrder();
}
