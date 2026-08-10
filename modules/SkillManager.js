import { INITIAL_SKILLS } from '../data/initialSkills.js';

export class SkillManager {
  constructor() {
    this.STORAGE_KEY = 'skill_collector_items';
    this.skills = this.loadSkills();
    this.listeners = [];
  }

  loadSkills() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load skills from localStorage', e);
    }
    // デフォルトデータを保存して初期化
    this.saveSkills(INITIAL_SKILLS);
    return INITIAL_SKILLS;
  }

  saveSkills(skills) {
    this.skills = skills;
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(skills));
    } catch (e) {
      console.error('Failed to save skills', e);
    }
    this.notify();
  }

  onChange(callback) {
    this.listeners.push(callback);
  }

  notify() {
    this.listeners.forEach(cb => cb(this.skills));
  }

  getAllSkills() {
    return this.skills;
  }

  addSkill(newSkill) {
    const updated = [newSkill, ...this.skills];
    this.saveSkills(updated);
    return newSkill;
  }

  updateSkill(id, updatedFields) {
    const updated = this.skills.map(s => s.id === id ? { ...s, ...updatedFields } : s);
    this.saveSkills(updated);
  }

  deleteSkill(id) {
    const updated = this.skills.filter(s => s.id !== id);
    this.saveSkills(updated);
  }

  toggleFavorite(id) {
    const skill = this.skills.find(s => s.id === id);
    if (skill) {
      this.updateSkill(id, { isFavorite: !skill.isFavorite });
    }
  }

  searchSkills(query, categoryFilter = 'All', onlyFavorites = false) {
    return this.skills.filter(skill => {
      const matchesQuery = !query || 
        skill.name.toLowerCase().includes(query.toLowerCase()) ||
        skill.description.toLowerCase().includes(query.toLowerCase()) ||
        skill.tags.some(t => t.toLowerCase().includes(query.toLowerCase()));
      
      const matchesCategory = categoryFilter === 'All' || skill.category === categoryFilter;
      const matchesFav = !onlyFavorites || skill.isFavorite;

      return matchesQuery && matchesCategory && matchesFav;
    });
  }

  getStats() {
    const categories = {};
    let favorites = 0;
    this.skills.forEach(s => {
      categories[s.category] = (categories[s.category] || 0) + 1;
      if (s.isFavorite) favorites++;
    });

    return {
      total: this.skills.length,
      favorites,
      categories
    };
  }

  exportToSkillMd(skill) {
    return `---
name: ${skill.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}
description: "${skill.description.replace(/"/g, '\\"')}"
category: ${skill.category}
level: ${skill.level}
tags: [${skill.tags.map(t => `"${t}"`).join(', ')}]
author: ${skill.author}
date: ${skill.createdAt}
---

# ${skill.name}

## 概要
${skill.description}

## コードスニペット / 定義
\`\`\`
${skill.codeSnippet}
\`\`\`

## 使用手順・留意点
${skill.instructions}
`.trim();
  }

  exportToJson(skill) {
    return JSON.stringify(skill, null, 2);
  }
}
