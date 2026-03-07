# Topic Management System Design

## Overview

This design enables users to create, organize, and assign topics to passages. Topics form a hierarchical taxonomy that can be built independently or during passage saving.

## Goals

1. **Seamless Categorization**: Assign topics when saving passages
2. **Taxonomy Builder**: Create and organize topics hierarchically
3. **Discoverability**: Search and filter topics
4. **Flexibility**: Support both flat and nested topic structures

---

## User Stories

### As a user saving a passage:
- I want to quickly select existing topics
- I want to create new topics on-the-fly if needed
- I want to see the topic hierarchy to choose the right category
- I want to assign multiple topics to a passage

### As a user building my taxonomy:
- I want to create topics with descriptions
- I want to organize topics into parent-child hierarchies
- I want to search my topics by name
- I want to see all passages in a topic
- I want to reorder or move topics in the hierarchy

---

## Component Architecture

### 1. TopicPicker Component
**Purpose**: Reusable component for selecting/creating topics
**Locations Used**:
- BiblePassageFetcher (during save)
- Upload page (during upload)
- Passage detail page (add topics to existing)

**Features**:
- Search/filter existing topics
- Multi-select with checkboxes/tags
- Hierarchical display (tree view)
- "Create New Topic" inline button
- Selected topics preview (removable tags)

**Props**:
```typescript
interface TopicPickerProps {
  selectedTopics: string[]; // topic IDs
  onChange: (topicIds: string[]) => void;
  allowCreate?: boolean;
  maxSelections?: number;
  showHierarchy?: boolean;
}
```

### 2. TopicCreator Modal
**Purpose**: Create new topics with full details
**Trigger**: From TopicPicker or standalone

**Fields**:
- Name (required)
- Description (optional)
- Parent Topic (dropdown - optional)
- Color picker (default: random or theme color)
- Icon picker (optional)

### 3. TopicManager Page (Enhanced UserTaxonomy)
**Purpose**: Full taxonomy management interface
**URL**: `/taxonomy` or `/topics`

**Features**:
- Hierarchical tree view (expandable/collapsible)
- Drag-and-drop reordering
- Search/filter bar
- Create/Edit/Delete actions
- View passages in topic
- Topic details sidebar

### 4. TopicTree Component
**Purpose**: Display hierarchical topic structure
**Used In**: TopicManager, TopicPicker

**Features**:
- Recursive tree rendering
- Expand/collapse nodes
- Indentation for hierarchy levels
- Selection checkboxes (in picker mode)
- Drag handles (in manager mode)

---

## API Enhancements

### New Endpoints Needed

```javascript
// Get hierarchical topic tree for current user
GET /api/topics/tree
Response: {
  topics: [
    {
      id: string,
      name: string,
      description?: string,
      color: string,
      parentId?: string,
      children: [...] // nested
    }
  ]
}

// Search/filter topics
GET /api/topics/search?q=love&includeParents=true
Response: {
  topics: [...],
  total: number
}

// Get topics by user (for current user's taxonomy)
GET /api/topics/my-topics
Response: {
  topics: [...],
  hierarchy: [...]
}

// Update topic parent (for reordering)
PUT /api/topics/:id/parent
Body: { parentId: string | null }

// Bulk assign topics to passage
POST /api/user-passages/:id/topics
Body: { topicIds: string[], notes?: string }
```

### Enhanced Existing Endpoints

```javascript
// Update to include hierarchical info
GET /api/topics/:id
Response: {
  ...topic,
  parent?: Topic,
  children: Topic[],
  breadcrumbs: Topic[] // path to root
}
```

---

## UX Flows

### Flow 1: Save Passage with Topics

```
User clicks "Save to My Collection"
  ↓
Show TopicPicker Modal
  ├─ Display: Selected topics (if any)
  ├─ Display: Search bar
  ├─ Display: Topic tree (hierarchical)
  ├─ Button: "Create New Topic"
  └─ Button: "Save Passage"
  ↓
User searches or browses topics
  ↓
User checks topics to assign
  ↓
[Optional] User clicks "Create New Topic"
  → Show TopicCreator modal
  → User fills form
  → New topic appears selected
  ↓
User clicks "Save Passage"
  → API call with passage + selected topic IDs
  → Success: Modal closes, show confirmation
```

### Flow 2: Build Taxonomy

```
User navigates to /taxonomy
  ↓
TopicManager page loads
  ├─ Left sidebar: Topic tree (draggable)
  ├─ Right panel: Topic details/passages
  └─ Top bar: Search, Create button
  ↓
User can:
  ├─ Click + to create root topic
  ├─ Click topic to view details
  ├─ Drag topic to reorder/change parent
  ├─ Search to filter tree
  └─ Edit/delete via context menu
```

### Flow 3: Quick Topic Creation

```
User clicks "Create New Topic" (from picker or manager)
  ↓
TopicCreator modal opens
  ├─ Name input (auto-focus)
  ├─ Description textarea
  ├─ Parent dropdown (topics tree)
  ├─ Color picker
  └─ Create / Cancel buttons
  ↓
User fills and submits
  → API: POST /api/topics
  → Topic appears in list/tree
  → Auto-selected if from picker
```

---

## Data Model (Existing - No Changes Needed)

The Prisma schema already supports everything we need:

```prisma
model Topic {
  id            String    @id @default(uuid())
  name          String
  description   String?
  parentTopicId String?   // Enables hierarchy
  parentTopic   Topic?    @relation("TopicHierarchy", fields: [parentTopicId], references: [id])
  childTopics   Topic[]   @relation("TopicHierarchy")
  color         String    @default("#4285F4")
  icon          String    @default("tag")
  // ... other fields
}

model UserPassageTopic {
  userPassageId String
  topicId       String
  // Junction table for passage-topic association
}
```

---

## UI Mockups (Text Description)

### TopicPicker Modal
```
┌─────────────────────────────────────────┐
│  Categorize Passage                [×]  │
├─────────────────────────────────────────┤
│  Selected: [Love ▢] [Faith ▢]           │
├─────────────────────────────────────────┤
│  [🔍 Search topics...          ]        │
├─────────────────────────────────────────┤
│  ▼ Doctrines                            │
│    ☐ Salvation                          │
│    ☑ Love                               │
│    ☐ Grace                              │
│  ▼ Christian Living                     │
│    ☐ Prayer                             │
│    ☑ Faith                              │
│    ▼ Relationships                      │
│      ☐ Marriage                         │
│      ☐ Friendship                       │
├─────────────────────────────────────────┤
│  [+ Create New Topic]    [Save Passage] │
└─────────────────────────────────────────┘
```

### TopicManager Page
```
┌────────────────────────────────────────────────────────┐
│ My Taxonomy                                 [+ Create] │
├────────────────────────────────────────────────────────┤
│ [🔍 Search...    ]    [Filter ▼] [View: Tree ▼]       │
├──────────────────────┬─────────────────────────────────┤
│ Topic Tree           │ Topic Details                   │
│ ──────────────────   │ ─────────────────────────────── │
│ ▼ Doctrines          │                                 │
│   🟦 Salvation       │ 🟦 Love                         │
│   🟥 Love        ✓   │                                 │
│   🟩 Grace           │ Description: God's love for     │
│ ▶ Christian Living   │ humanity and our call to love   │
│ ▶ Bible Study        │ one another                     │
│                      │                                 │
│ [Drag to reorder]    │ Parent: Doctrines               │
│                      │ Passages: 12                    │
│                      │                                 │
│                      │ [Edit] [Delete] [View Passages] │
└──────────────────────┴─────────────────────────────────┘
```

---

## Implementation Phases

### Phase 1: Core Topic Picker (MVP)
**Goal**: Enable topic selection during passage save

**Components**:
- TopicPicker modal component
- Basic topic list (flat, no hierarchy yet)
- Create topic inline (name only)
- Integrate into BiblePassageFetcher

**APIs**:
- GET /api/topics (existing - enhance with user filter)
- POST /api/topics (existing)

**Time**: 1-2 days

### Phase 2: Hierarchical Display
**Goal**: Show and navigate topic hierarchy

**Components**:
- TopicTree recursive component
- Expandable/collapsible nodes
- Indentation for hierarchy levels
- Update TopicPicker to show tree

**APIs**:
- GET /api/topics/tree (new)
- Handle parent assignment on create

**Time**: 2-3 days

### Phase 3: Topic Manager Page
**Goal**: Full taxonomy management

**Components**:
- Enhanced UserTaxonomy page
- Topic details panel
- Passage list for topic
- Topic editing inline

**APIs**:
- PUT /api/topics/:id/parent (new)
- Enhanced GET /api/topics/:id with breadcrumbs

**Time**: 2-3 days

### Phase 4: Advanced Features
**Goal**: Search, reorder, polish

**Components**:
- Search/filter in TopicPicker
- Drag-and-drop reordering
- TopicCreator modal with full fields
- Color/icon pickers

**APIs**:
- GET /api/topics/search (new)

**Time**: 2-3 days

### Phase 5: Integration Points
**Goal**: Connect to other parts of app

**Components**:
- TopicPicker in Upload page
- Add topics to existing passages
- Topic suggestions based on passage text

**Time**: 1-2 days

---

## Technical Notes

### State Management
- Topics can be cached globally (AuthContext or new TopicContext)
- Invalidation on create/update/delete

### Performance
- Lazy load topic children (not entire tree)
- Debounce search input
- Virtualize long topic lists

### Accessibility
- Keyboard navigation for tree
- ARIA labels for checkboxes
- Focus management in modals

### Responsive Design
- Tree view → Accordion on mobile
- Modal → Full screen on mobile
- Side-by-side → Stacked on mobile

---

## Open Questions

1. **Topic Sharing**: Should users see other users' topics in the picker?
   - Option A: Only my topics (simpler)
   - Option B: All public topics with attribution
   - Recommendation: Start with Option A

2. **Topic Limits**: Should there be limits per user?
   - Free tier: 50 topics
   - Premium: Unlimited
   - Or no limits for now?

3. **Auto-categorization**: Should we suggest topics based on passage content?
   - Could use simple keyword matching initially
   - ML-based later

4. **Topic Icons**: Use predefined set or allow any emoji?
   - Predefined: Consistent UI
   - Any emoji: More flexible
   - Recommendation: Predefined set + color picker

---

## Next Steps

1. Review this design document
2. Decide on Phase 1 scope (MVP vs full feature)
3. Prioritize open questions
4. Begin implementation in Code mode

Would you like to proceed with Phase 1, or would you like to discuss/modify any part of this design?