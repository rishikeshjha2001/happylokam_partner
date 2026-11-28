import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Tag, Layers, Sparkles, Plus, X, Check } from 'lucide-react-native';
import {
  PARTNER_CATEGORIES,
  getSubCategoriesForCategory,
  getSuggestedTagsForCategory,
} from '../constants/partnerTaxonomy';

interface PartnerClassificationSectionProps {
  category: string;
  subCategory: string;
  tags: string[];
  onCategoryChange?: (category: string) => void;
  onSubCategoryChange: (subCategory: string) => void;
  onTagsChange: (tags: string[]) => void;
  allowCategorySwitch?: boolean;
}

export default function PartnerClassificationSection({
  category,
  subCategory,
  tags,
  onCategoryChange,
  onSubCategoryChange,
  onTagsChange,
  allowCategorySwitch = true,
}: PartnerClassificationSectionProps) {
  const [customTagInput, setCustomTagInput] = useState('');

  const subCategories = getSubCategoriesForCategory(category);
  const suggestedTags = getSuggestedTagsForCategory(category);

  const toggleTag = (tagVal: string) => {
    const exists = tags.some((t) => t.toLowerCase() === tagVal.toLowerCase());
    if (exists) {
      onTagsChange(tags.filter((t) => t.toLowerCase() !== tagVal.toLowerCase()));
    } else {
      onTagsChange([...tags, tagVal]);
    }
  };

  const handleAddCustomTag = () => {
    const clean = customTagInput.trim();
    if (!clean) return;
    const parts = clean.split(',').map((p) => p.trim()).filter(Boolean);
    const updated = [...tags];
    parts.forEach((p) => {
      if (!updated.some((t) => t.toLowerCase() === p.toLowerCase())) {
        updated.push(p);
      }
    });
    onTagsChange(updated);
    setCustomTagInput('');
  };

  return (
    <View style={styles.card}>
      {/* 1. Primary Category Grid */}
      {allowCategorySwitch && onCategoryChange && (
        <View style={styles.sectionBlock}>
          <View style={styles.titleRow}>
            <Layers size={15} color="#38bdf8" />
            <Text style={styles.blockTitle}>1. Select Service Category *</Text>
          </View>
          <Text style={styles.blockSub}>
            Pick the exact service type so customers find you effortlessly.
          </Text>
          <View style={styles.catGrid}>
            {PARTNER_CATEGORIES.map((c) => {
              const active = category.toUpperCase() === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.catCard, active && styles.catCardActive]}
                  onPress={() => onCategoryChange(c.id)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.catEmoji}>{c.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.catLabel, active && styles.catLabelActive]} numberOfLines={2}>
                      {c.label}
                    </Text>
                    <Text style={styles.catHint} numberOfLines={1}>
                      {c.hint}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* 2. Sub-Category Chips + Custom Input */}
      <View style={styles.sectionBlock}>
        <View style={styles.titleRow}>
          <Sparkles size={15} color="#38bdf8" />
          <Text style={styles.blockTitle}>2. Sub-Category / Specialization *</Text>
        </View>
        <Text style={styles.blockSub}>
          Choose a sub-category badge shown inside Explore &amp; Filters:
        </Text>

        <View style={styles.chipsWrap}>
          {subCategories.map((sub) => {
            const active = subCategory.trim().toLowerCase() === sub.toLowerCase();
            return (
              <TouchableOpacity
                key={sub}
                style={[styles.subChip, active && styles.subChipActive]}
                onPress={() => onSubCategoryChange(sub)}
                activeOpacity={0.8}
              >
                {active && <Check size={12} color="#ffffff" />}
                <Text style={[styles.subChipText, active && styles.subChipTextActive]}>
                  {sub}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Or type custom sub-category (e.g. Riverfront Marriage Lawn)"
          placeholderTextColor="#64748b"
          value={subCategory}
          onChangeText={onSubCategoryChange}
        />
      </View>

      {/* 3. Search Tags & Discovery Filters */}
      <View style={[styles.sectionBlock, { marginBottom: 0 }]}>
        <View style={styles.titleRow}>
          <Tag size={15} color="#38bdf8" />
          <Text style={styles.blockTitle}>3. Search Tags &amp; Highlights ({tags.length})</Text>
        </View>
        <Text style={styles.blockSub}>
          Tap tags or add custom search keywords so left-side filters match your listing:
        </Text>

        {tags.length > 0 && (
          <View style={styles.selectedTagsWrap}>
            {tags.map((t) => (
              <TouchableOpacity
                key={t}
                style={styles.selectedTagChip}
                onPress={() => toggleTag(t)}
                activeOpacity={0.8}
              >
                <Text style={styles.selectedTagText}>#{t}</Text>
                <X size={12} color="#ffffff" />
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.chipsWrap}>
          {suggestedTags.map((st) => {
            const isSelected = tags.some((t) => t.toLowerCase() === st.toLowerCase());
            return (
              <TouchableOpacity
                key={st}
                style={[styles.suggestTag, isSelected && styles.suggestTagActive]}
                onPress={() => toggleTag(st)}
                activeOpacity={0.8}
              >
                <Text style={[styles.suggestTagText, isSelected && styles.suggestTagTextActive]}>
                  {isSelected ? '✓ ' : '+ '}
                  {st}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.customTagRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginTop: 0 }]}
            placeholder="Add custom tag (e.g. Ganga View, Jain Thali)..."
            placeholderTextColor="#64748b"
            value={customTagInput}
            onChangeText={setCustomTagInput}
            onSubmitEditing={handleAddCustomTag}
          />
          <TouchableOpacity style={styles.addTagBtn} onPress={handleAddCustomTag} activeOpacity={0.85}>
            <Plus size={15} color="#ffffff" />
            <Text style={styles.addTagBtnText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0b1220',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
  sectionBlock: {
    marginBottom: 18,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 4,
  },
  blockTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#f8fafc',
  },
  blockSub: {
    fontSize: 11,
    color: '#94a3b8',
    marginBottom: 10,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: 12,
    padding: 10,
  },
  catCardActive: {
    backgroundColor: '#0c2340',
    borderColor: '#38bdf8',
  },
  catEmoji: {
    fontSize: 18,
  },
  catLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#e2e8f0',
  },
  catLabelActive: {
    color: '#38bdf8',
  },
  catHint: {
    fontSize: 9.5,
    color: '#64748b',
    marginTop: 2,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 10,
  },
  subChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
  },
  subChipActive: {
    backgroundColor: '#0284c7',
    borderColor: '#38bdf8',
  },
  subChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#cbd5e1',
  },
  subChipTextActive: {
    color: '#ffffff',
    fontWeight: '800',
  },
  selectedTagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: '#1e3a8a',
    marginBottom: 10,
  },
  selectedTagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#e11d48',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  selectedTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  suggestTag: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  suggestTagActive: {
    backgroundColor: '#064e3b',
    borderColor: '#10b981',
  },
  suggestTagText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#94a3b8',
  },
  suggestTagTextActive: {
    color: '#6ee7b7',
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#f8fafc',
    fontSize: 13,
  },
  customTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  addTagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#e11d48',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
  },
  addTagBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
});
