import { SkillManager } from './modules/SkillManager.js';
import { ChatBot } from './modules/ChatBot.js';
import { SkillExtractor } from './modules/SkillExtractor.js';

// DOM Element References
const skillsGrid = document.getElementById('skills-grid');
const searchInput = document.getElementById('search-input');
const categoryChips = document.getElementById('category-chips');
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const extractForm = document.getElementById('extract-form');
const extractInput = document.getElementById('extract-input');
const exportAllBtn = document.getElementById('export-all-btn');
const addSampleBtn = document.getElementById('add-sample-btn');

// Modal Elements
const skillModal = document.getElementById('skill-modal');
const modalTitle = document.getElementById('modal-title');
const modalCategory = document.getElementById('modal-category');
const modalDescription = document.getElementById('modal-description');
const modalCode = document.getElementById('modal-code');
const modalInstructions = document.getElementById('modal-instructions');
const modalLevel = document.getElementById('modal-level');
const modalClose = document.getElementById('modal-close');
const copySkillMdBtn = document.getElementById('copy-skillmd-btn');
const deleteSkillBtn = document.getElementById('delete-skill-btn');

// App State
const skillManager = new SkillManager();
const chatBot = new ChatBot(skillManager);
let activeCategory = 'All';
let currentActiveSkill = null;

// Initialize Application
function initApp() {
  renderSkills();
  initBotChat();
  setupEventListeners();
  refreshIcons();
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Render Skill Gallery Grid
function renderSkills() {
  const query = searchInput.value;
  const isFav = activeCategory === 'Favorites';
  const catFilter = isFav ? 'All' : activeCategory;

  const skills = skillManager.searchSkills(query, catFilter, isFav);

  if (skills.length === 0) {
    skillsGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
        <i data-lucide="inbox" style="width: 48px; height: 48px; margin-bottom: 1rem; opacity: 0.5;"></i>
        <p style="font-size: 1.1rem; font-weight: 500;">条件に一致するスキルが見つかりません</p>
        <p style="font-size: 0.85rem; margin-top: 0.25rem;">左側のBotまたは抽出フォームから新しいスキルを収集・登録してください。</p>
      </div>
    `;
    refreshIcons();
    return;
  }

  skillsGrid.innerHTML = skills.map(skill => `
    <div class="skill-card" data-id="${skill.id}">
      <div>
        <div class="card-top">
          <span class="category-tag ${skill.category}">${skill.category}</span>
          <button class="fav-btn ${skill.isFavorite ? 'active' : ''}" data-fav-id="${skill.id}" title="お気に入り切替">
            ${skill.isFavorite ? '★' : '☆'}
          </button>
        </div>
        <h3 class="skill-title">${escapeHtml(skill.name)}</h3>
        ${skill.imageUrl ? `<div style="margin: 0.5rem 0; max-height: 140px; overflow: hidden; border-radius: var(--radius-md); border: 1px solid var(--border-color);"><img src="${escapeHtml(skill.imageUrl)}" style="width: 100%; height: 100%; object-fit: cover;" alt="Skill Attachment"></div>` : ''}
        <p class="skill-desc">${escapeHtml(skill.description)}</p>
      </div>

      <div>
        <div class="tags-list" style="margin-bottom: 0.75rem;">
          ${skill.tags.map(t => `<span class="tag-badge">#${escapeHtml(t)}</span>`).join('')}
        </div>
        <div class="card-footer">
          <span class="level-indicator">Level: ${skill.level}</span>
          <div class="card-actions">
            <button class="btn btn-secondary btn-icon view-btn" data-id="${skill.id}" title="詳細・エクスポート">
              <i data-lucide="eye"></i> 詳細
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  refreshIcons();
}

// Bot Chat Initialization
function initBotChat() {
  const initialBotMessage = {
    sender: 'bot',
    message: '🤖 こんにちは！スキル収集Botです。\nコード、プロンプト、SKILL.md構文を入力すると自動解析してライブラリに保存できます。\nまた「Reactのスキルを探して」「統計を教えて」などの対話も可能です！'
  };
  appendMessage(initialBotMessage);
}

function appendMessage({ sender, message }) {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;
  bubble.innerText = message;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Event Listeners Setup
function setupEventListeners() {
  // Skill Manager State Observer
  skillManager.onChange(() => {
    renderSkills();
  });

  // Search Input
  searchInput.addEventListener('input', () => renderSkills());

  // Category Filter Chips
  categoryChips.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    activeCategory = chip.dataset.category;
    renderSkills();
  });

  // Bot Chat Form Submit
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const userText = chatInput.value.trim();
    if (!userText) return;

    appendMessage({ sender: 'user', message: userText });
    chatInput.value = '';

    setTimeout(() => {
      const botResponse = chatBot.processMessage(userText);
      appendMessage(botResponse);
    }, 300);
  });

  // Direct Extract Form Submit
  extractForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = extractInput.value.trim();
    if (!text) return;

    const extracted = SkillExtractor.extractFromText(text);
    if (extracted) {
      skillManager.addSkill(extracted);
      extractInput.value = '';
      appendMessage({
        sender: 'bot',
        message: `✨ 自動解析完了！スキル **「${extracted.name}」** を正常にインポートしました。`
      });
    }
  });

  // Favorite toggle & View Modal Delegated Events
  skillsGrid.addEventListener('click', (e) => {
    const favBtn = e.target.closest('.fav-btn');
    if (favBtn) {
      e.stopPropagation();
      const id = favBtn.dataset.favId;
      skillManager.toggleFavorite(id);
      return;
    }

    const viewBtn = e.target.closest('.view-btn');
    const card = e.target.closest('.skill-card');
    if (viewBtn || card) {
      const id = (viewBtn || card).dataset.id;
      openModal(id);
    }
  });

  // Modal Action Listeners
  modalClose.addEventListener('click', closeModal);
  skillModal.addEventListener('click', (e) => {
    if (e.target === skillModal) closeModal();
  });

  copySkillMdBtn.addEventListener('click', () => {
    if (!currentActiveSkill) return;
    const markdownStr = skillManager.exportToSkillMd(currentActiveSkill);
    navigator.clipboard.writeText(markdownStr).then(() => {
      const originalText = copySkillMdBtn.innerHTML;
      copySkillMdBtn.innerHTML = '<i data-lucide="check"></i> コピー完了！';
      refreshIcons();
      setTimeout(() => {
        copySkillMdBtn.innerHTML = originalText;
        refreshIcons();
      }, 2000);
    });
  });

  deleteSkillBtn.addEventListener('click', () => {
    if (!currentActiveSkill) return;
    if (confirm(`スキル「${currentActiveSkill.name}」を削除しますか？`)) {
      skillManager.deleteSkill(currentActiveSkill.id);
      closeModal();
    }
  });

  // Top Nav Actions
  exportAllBtn.addEventListener('click', () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(skillManager.getAllSkills(), null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `skills-export-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  });

  addSampleBtn.addEventListener('click', () => {
    const samplePrompts = [
      `name: PostgreSQL Index Tuning\ncategory: Backend\n\n# PostgreSQL インデックス最適化\nB-Tree インデックスと EXPLAIN ANALYZE によるクエリプラン最適化のノウハウ。`,
      `name: Tailwind CSS Dynamic Glow Effects\ncategory: Frontend\n\n# Dynamic Glow Effect\nCSS drop-shadow と custom keyframes を組み合わせたハイエンドネオンエフェクト。`,
      `name: Kubernetes Pod Autoscaling (HPA)\ncategory: DevOps\n\n# K8s HPA Configuration\nCPU/メモリ使用率に応じたメトリクスサーバー連動のオートスケーリング設定 yaml。`
    ];
    const randomSample = samplePrompts[Math.floor(Math.random() * samplePrompts.length)];
    const extracted = SkillExtractor.extractFromText(randomSample);
    skillManager.addSkill(extracted);
    appendMessage({
      sender: 'bot',
      message: `🎉 サンプルスキル **「${extracted.name}」** を生成・自動登録しました！`
    });
  });
}

// Modal Controllers
function openModal(id) {
  const skill = skillManager.getAllSkills().find(s => s.id === id);
  if (!skill) return;

  currentActiveSkill = skill;
  modalTitle.innerText = skill.name;
  modalCategory.innerText = skill.category;
  modalCategory.className = `category-tag ${skill.category}`;
  modalDescription.innerText = skill.description;
  modalCode.innerText = skill.codeSnippet || '// スニペットなし';
  modalInstructions.innerText = skill.instructions || '使い方の特記事項なし';
  modalLevel.innerText = `Level: ${skill.level} | 著者: ${skill.author} | 追加日: ${skill.createdAt}`;

  skillModal.classList.add('open');
  refreshIcons();
}

function closeModal() {
  skillModal.classList.remove('open');
  currentActiveSkill = null;
}

// Utility: HTML Escape
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, function(m) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    }[m];
  });
}

// App Launch
document.addEventListener('DOMContentLoaded', initApp);
