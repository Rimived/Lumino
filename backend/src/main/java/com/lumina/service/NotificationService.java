package com.lumina.service;

import com.lumina.entity.Notification;
import com.lumina.entity.User;
import com.lumina.exception.ApiException;
import com.lumina.repository.NotificationRepository;
import com.lumina.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public Page<NotificationResponse> getUserNotifications(Long userId, Integer page, Integer size) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));

        PageRequest pageable = PageRequest.of(page != null ? page : 0, size != null ? size : 20,
            Sort.by("createdAt").descending());

        return notificationRepository.findByUser(user, pageable)
            .map(NotificationResponse::fromEntity);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));
        return notificationRepository.countByUserAndIsReadFalse(user);
    }

    @Transactional
    public void markAsRead(Long userId, Long notificationId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));

        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new ApiException("Notification not found", 404));

        if (!notification.getUser().getId().equals(userId)) {
            throw new ApiException("Notification does not belong to this user", 403);
        }

        notification.setIsRead(true);
        notification.setReadAt(java.time.Instant.now());
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));

        List<Notification> unread = notificationRepository.findByUserAndIsReadFalse(user);
        unread.forEach(n -> {
            n.setIsRead(true);
            n.setReadAt(java.time.Instant.now());
        });
        notificationRepository.saveAll(unread);
    }

    @Transactional
    public void createNotification(Long userId, Notification.NotificationType type, String title, String content, String data) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));

        Notification notification = Notification.builder()
            .user(user)
            .type(type)
            .title(title)
            .content(content)
            .data(data)
            .isRead(false)
            .build();

        notificationRepository.save(notification);
        log.info("Notification created for user {}: {}", userId, title);
    }

    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    public static class NotificationResponse {
        private Long id;
        private Notification.NotificationType type;
        private String title;
        private String content;
        private String data;
        private Boolean isRead;
        private java.time.Instant createdAt;
        private java.time.Instant readAt;

        public static NotificationResponse fromEntity(Notification notification) {
            return NotificationResponse.builder()
                .id(notification.getId())
                .type(notification.getType())
                .title(notification.getTitle())
                .content(notification.getContent())
                .data(notification.getData())
                .isRead(notification.getIsRead())
                .createdAt(notification.getCreatedAt())
                .readAt(notification.getReadAt())
                .build();
        }
    }
}
