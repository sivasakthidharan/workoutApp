package com.workout.workout.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.workout.workout.model.AppUser;


@Repository
public interface AppUserRepository  extends JpaRepository<AppUser, Long> {
		Optional<AppUser> findByUserId(String userId);
}
