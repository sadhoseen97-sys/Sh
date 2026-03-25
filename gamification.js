/**
 * نظام المكافآت والأوسمة والتنبيهات المتقدمة
 * Gamification System for Quran Memorization App
 */

// ===== BADGES (الأوسمة) =====
const BADGES = {
  FIRST_PAGE: {
    id: 'first_page',
    name: 'البداية المباركة',
    description: 'حفظ أول صفحة من القرآن',
    icon: '🌟',
    condition: (memPgs) => memPgs >= 1
  },
  FIRST_JUZ: {
    id: 'first_juz',
    name: 'إتمام الجزء الأول',
    description: 'حفظ 20 صفحة (الجزء الأول)',
    icon: '📖',
    condition: (memPgs) => memPgs >= 20
  },
  QUARTER_COMPLETE: {
    id: 'quarter_complete',
    name: 'ربع المصحف',
    description: 'حفظ 151 صفحة (ربع المصحف)',
    icon: '📗',
    condition: (memPgs) => memPgs >= 151
  },
  HALF_COMPLETE: {
    id: 'half_complete',
    name: 'نصف المصحف',
    description: 'حفظ 302 صفحة (نصف المصحف)',
    icon: '📕',
    condition: (memPgs) => memPgs >= 302
  },
  THREE_QUARTER_COMPLETE: {
    id: 'three_quarter_complete',
    name: 'ثلاثة أرباع المصحف',
    description: 'حفظ 453 صفحة (ثلاثة أرباع)',
    icon: '📙',
    condition: (memPgs) => memPgs >= 453
  },
  COMPLETE: {
    id: 'complete',
    name: 'حافظ القرآن الكريم',
    description: 'حفظ المصحف كاملاً (604 صفحة)',
    icon: '👑',
    condition: (memPgs) => memPgs >= 604
  },
  WEEK_STREAK: {
    id: 'week_streak',
    name: 'أسبوع متتالي',
    description: 'الالتزام بالحفظ لمدة 7 أيام متتالية',
    icon: '🔥',
    condition: (streak) => streak >= 7
  },
  MONTH_STREAK: {
    id: 'month_streak',
    name: 'شهر مستمر',
    description: 'الالتزام بالحفظ لمدة 30 يوم متتالي',
    icon: '💪',
    condition: (streak) => streak >= 30
  },
  EARLY_BIRD: {
    id: 'early_bird',
    name: 'الطير المبكر',
    description: 'إكمال مهام اليوم قبل الساعة 8 صباحاً',
    icon: '🌅',
    condition: () => true // يتم التحقق منها بشكل منفصل
  },
  PERFECT_WEEK: {
    id: 'perfect_week',
    name: 'أسبوع مثالي',
    description: 'إكمال جميع مهام الأسبوع بدون أي تخطي',
    icon: '⭐',
    condition: () => true // يتم التحقق منها بشكل منفصل
  }
};

// ===== ACHIEVEMENTS SYSTEM =====
class AchievementSystem {
  constructor() {
    this.unlockedBadges = this.loadBadges();
    this.achievements = this.loadAchievements();
  }

  loadBadges() {
    try {
      const stored = localStorage.getItem('qplan2_badges');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  }

  saveBadges() {
    try {
      localStorage.setItem('qplan2_badges', JSON.stringify(this.unlockedBadges));
    } catch (e) {}
  }

  loadAchievements() {
    try {
      const stored = localStorage.getItem('qplan2_achievements');
      return stored ? JSON.parse(stored) : {};
    } catch (e) {
      return {};
    }
  }

  saveAchievements() {
    try {
      localStorage.setItem('qplan2_achievements', JSON.stringify(this.achievements));
    } catch (e) {}
  }

  checkAndUnlockBadges(memPgs, streak) {
    const newBadges = [];

    // Check all badges
    Object.values(BADGES).forEach(badge => {
      if (!this.unlockedBadges.includes(badge.id)) {
        let shouldUnlock = false;

        if (badge.id === 'early_bird') {
          // Check if completed today before 8 AM
          const now = new Date();
          if (now.getHours() < 8) {
            shouldUnlock = true;
          }
        } else if (badge.id === 'perfect_week') {
          // Check if all tasks in the week are completed
          shouldUnlock = this.checkPerfectWeek();
        } else if (badge.id.includes('streak')) {
          shouldUnlock = badge.condition(streak);
        } else {
          shouldUnlock = badge.condition(memPgs);
        }

        if (shouldUnlock) {
          this.unlockedBadges.push(badge.id);
          newBadges.push(badge);
        }
      }
    });

    if (newBadges.length > 0) {
      this.saveBadges();
      this.triggerBadgeNotifications(newBadges);
    }

    return newBadges;
  }

  checkPerfectWeek() {
    // Implementation would check if all tasks in current week are completed
    return false;
  }

  triggerBadgeNotifications(badges) {
    badges.forEach((badge, index) => {
      setTimeout(() => {
        this.showBadgeNotification(badge);
        this.triggerConfetti();
      }, index * 500);
    });
  }

  showBadgeNotification(badge) {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      background: linear-gradient(135deg, #ffd700, #ffed4e);
      color: #333;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      z-index: 10000;
      animation: slideIn 0.5s ease;
      font-family: 'Cairo', sans-serif;
      max-width: 300px;
    `;

    notification.innerHTML = `
      <div style="font-size: 2rem; margin-bottom: 10px;">${badge.icon}</div>
      <div style="font-weight: 700; font-size: 1.1rem; margin-bottom: 5px;">🎉 ${badge.name}</div>
      <div style="font-size: 0.9rem; opacity: 0.8;">${badge.description}</div>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'slideOut 0.5s ease';
      setTimeout(() => notification.remove(), 500);
    }, 4000);
  }

  getBadgesHTML() {
    if (this.unlockedBadges.length === 0) {
      return '<div style="text-align: center; color: var(--txt3); padding: 20px;">لم تحصل على أي أوسمة بعد</div>';
    }

    return this.unlockedBadges.map(badgeId => {
      const badge = Object.values(BADGES).find(b => b.id === badgeId);
      if (!badge) return '';
      return `
        <div style="display: flex; align-items: center; gap: 10px; padding: 10px; background: var(--bg); border-radius: var(--rad-s); margin-bottom: 8px;">
          <div style="font-size: 1.5rem;">${badge.icon}</div>
          <div>
            <div style="font-weight: 700; font-size: 0.9rem;">${badge.name}</div>
            <div style="font-size: 0.8rem; color: var(--txt3);">${badge.description}</div>
          </div>
        </div>
      `;
    }).join('');
  }
}

// ===== CONFETTI EFFECT =====
function triggerConfetti() {
  const confettiCount = 50;
  const colors = ['#ffd700', '#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7'];

  for (let i = 0; i < confettiCount; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * window.innerWidth + 'px';
    confetti.style.top = '-10px';
    confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.width = (Math.random() * 10 + 5) + 'px';
    confetti.style.height = (Math.random() * 10 + 5) + 'px';
    confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
    confetti.style.opacity = Math.random() * 0.7 + 0.3;
    confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
    confetti.style.animationDelay = (Math.random() * 0.5) + 's';

    document.body.appendChild(confetti);

    setTimeout(() => confetti.remove(), 4000);
  }
}

// ===== MILESTONE NOTIFICATIONS =====
function checkMilestones(memPgs, totalPages) {
  const milestones = [20, 50, 100, 151, 200, 302, 453, 604];
  const lastMilestone = parseInt(localStorage.getItem('qplan2_lastMilestone') || '0');

  for (let milestone of milestones) {
    if (memPgs >= milestone && lastMilestone < milestone) {
      const percentage = Math.round((milestone / totalPages) * 100);
      showMilestoneNotification(milestone, percentage);
      localStorage.setItem('qplan2_lastMilestone', milestone.toString());
      break;
    }
  }
}

function showMilestoneNotification(pages, percentage) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    z-index: 10000;
    animation: slideIn 0.5s ease;
    font-family: 'Cairo', sans-serif;
    max-width: 300px;
  `;

  notification.innerHTML = `
    <div style="font-size: 1.5rem; margin-bottom: 10px;">🎯</div>
    <div style="font-weight: 700; font-size: 1.1rem; margin-bottom: 5px;">تم الوصول إلى ${pages} صفحة!</div>
    <div style="font-size: 0.9rem; opacity: 0.9;">لقد أكملت ${percentage}% من المصحف الشريف</div>
    <div style="margin-top: 10px; background: rgba(255,255,255,0.2); padding: 8px; border-radius: 6px; font-size: 0.85rem;">
      استمر في المسيرة المباركة 🤲
    </div>
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.5s ease';
    setTimeout(() => notification.remove(), 500);
  }, 5000);
}

// ===== DAILY REMINDER =====
function scheduleDailyReminder() {
  const reminderTime = localStorage.getItem('qplan2_reminderTime') || '08:00';
  const [hours, minutes] = reminderTime.split(':').map(Number);

  function checkAndSendReminder() {
    const now = new Date();
    const scheduledTime = new Date();
    scheduledTime.setHours(hours, minutes, 0, 0);

    if (now >= scheduledTime && now.getTime() - scheduledTime.getTime() < 60000) {
      // Send reminder within 1 minute of scheduled time
      const today = getKey(now);
      if (!localStorage.getItem('qplan2_reminderSent_' + today)) {
        sendDailyReminder();
        localStorage.setItem('qplan2_reminderSent_' + today, '1');
      }
    }
  }

  // Check every minute
  setInterval(checkAndSendReminder, 60000);
  checkAndSendReminder(); // Check immediately
}

function sendDailyReminder() {
  if ('Notification' in window && Notification.permission === 'granted') {
    const today = new Date();
    const todaySchedule = schedule.find(d => 
      d.date.getFullYear() === today.getFullYear() &&
      d.date.getMonth() === today.getMonth() &&
      d.date.getDate() === today.getDate()
    );

    if (todaySchedule && !todaySchedule.isFri) {
      let taskText = '';
      if (todaySchedule.mem) {
        const pageInfo = getPageInfo(todaySchedule.mem.page);
        taskText = `حفظ الصفحة ${todaySchedule.mem.page} من سورة ${pageInfo.surah}`;
      } else if (todaySchedule.rev) {
        taskText = `مراجعة: ${todaySchedule.rev.lbl}`;
      }

      if (taskText) {
        new Notification('⏰ تذكير يومي - خطة حفظ القرآن', {
          body: taskText,
          icon: '📖',
          badge: '📖',
          tag: 'daily-reminder',
          requireInteraction: false
        });
      }
    }
  }
}

// ===== STATISTICS MODAL =====
function showStatisticsModal(memPgs, totalPages, doCbs, totCbs, streak) {
  const modal = document.createElement('div');
  modal.className = 'modal show';
  modal.id = 'statsModal';
  modal.style.cssText = 'display: flex; align-items: center; justify-content: center;';

  const percentage = Math.round((memPgs / totalPages) * 100);
  const completionDays = doCbs;
  const totalDays = totCbs;
  const completionRate = Math.round((completionDays / totalDays) * 100);

  const pagesPerDay = (memPgs / Math.max(completionDays, 1)).toFixed(2);
  const daysRemaining = Math.ceil((totalPages - memPgs) / pagesPerDay);
  const estimatedCompletion = new Date();
  estimatedCompletion.setDate(estimatedCompletion.getDate() + daysRemaining);

  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h2>📊 إحصائيات التقدم</h2>
        <button class="close-btn" onclick="document.getElementById('statsModal').remove()">&times;</button>
      </div>
      <div style="padding: 20px;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
          <div style="background: var(--bg); padding: 15px; border-radius: var(--rad-s); text-align: center;">
            <div style="font-size: 1.8rem; font-weight: 700; color: var(--g2);">${percentage}%</div>
            <div style="font-size: 0.9rem; color: var(--txt3);">نسبة الإنجاز</div>
          </div>
          <div style="background: var(--bg); padding: 15px; border-radius: var(--rad-s); text-align: center;">
            <div style="font-size: 1.8rem; font-weight: 700; color: var(--g2);">${streak}</div>
            <div style="font-size: 0.9rem; color: var(--txt3);">يوم متتالي 🔥</div>
          </div>
          <div style="background: var(--bg); padding: 15px; border-radius: var(--rad-s); text-align: center;">
            <div style="font-size: 1.8rem; font-weight: 700; color: var(--g2);">${memPgs}</div>
            <div style="font-size: 0.9rem; color: var(--txt3);">صفحة محفوظة</div>
          </div>
          <div style="background: var(--bg); padding: 15px; border-radius: var(--rad-s); text-align: center;">
            <div style="font-size: 1.8rem; font-weight: 700; color: var(--g2);">${completionRate}%</div>
            <div style="font-size: 0.9rem; color: var(--txt3);">معدل الالتزام</div>
          </div>
        </div>

        <div style="background: var(--bg); padding: 15px; border-radius: var(--rad-s); margin-bottom: 20px;">
          <div style="font-weight: 700; margin-bottom: 10px;">📈 معدل التقدم</div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 0.9rem;">
            <span>صفحات في اليوم:</span>
            <span style="font-weight: 700;">${pagesPerDay}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 0.9rem;">
            <span>الأيام المتبقية:</span>
            <span style="font-weight: 700;">${daysRemaining} يوم</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 0.9rem;">
            <span>التاريخ المتوقع للإنهاء:</span>
            <span style="font-weight: 700;">${estimatedCompletion.toLocaleDateString('ar-EG')}</span>
          </div>
        </div>

        <div style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 15px; border-radius: var(--rad-s); text-align: center;">
          <div style="font-size: 1.2rem; margin-bottom: 5px;">🎯 هدفك قريب جداً!</div>
          <div style="font-size: 0.9rem; opacity: 0.9;">استمر في الالتزام والمثابرة</div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  modal.onclick = function(event) {
    if (event.target === modal) {
      modal.remove();
    }
  };
}

// ===== EXPORT STATS =====
function exportStatistics(memPgs, totalPages, doCbs, totCbs, streak) {
  const percentage = Math.round((memPgs / totalPages) * 100);
  const completionRate = Math.round((doCbs / totCbs) * 100);

  const stats = `
خطة حفظ القرآن الكريم - تقرير التقدم
=====================================

تاريخ التقرير: ${new Date().toLocaleDateString('ar-EG')}

📊 الإحصائيات الرئيسية:
- نسبة الإنجاز: ${percentage}%
- عدد الصفحات المحفوظة: ${memPgs} من ${totalPages}
- معدل الالتزام: ${completionRate}%
- الأيام المتتالية: ${streak} يوم 🔥

📈 التفاصيل:
- المهام المنجزة: ${doCbs} من ${totCbs}
- الصفحات المتبقية: ${totalPages - memPgs}

تم إنشاء التقرير بواسطة تطبيق خطة حفظ القرآن الكريم
  `;

  const blob = new Blob([stats], { type: 'text/plain;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `quran-progress-${new Date().toISOString().split('T')[0]}.txt`;
  link.click();
}

// ===== ADD STYLES =====
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }

  @keyframes confetti-fall {
    to {
      transform: translateY(100vh) rotate(360deg);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

// Initialize when document is ready
let achievementSystem = null;
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    achievementSystem = new AchievementSystem();
  });
} else {
  achievementSystem = new AchievementSystem();
}
