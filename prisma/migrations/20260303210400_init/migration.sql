-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "name" VARCHAR(100),
    "bio" TEXT,
    "profile_picture" VARCHAR(255) NOT NULL DEFAULT 'default-profile.png',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "last_login" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "share_passages" BOOLEAN NOT NULL DEFAULT true,
    "share_topics" BOOLEAN NOT NULL DEFAULT true,
    "share_profile" BOOLEAN NOT NULL DEFAULT true,
    "email_notifications" BOOLEAN NOT NULL DEFAULT true,
    "passage_shared_notify" BOOLEAN NOT NULL DEFAULT true,
    "topic_copied_notify" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "passages" (
    "id" TEXT NOT NULL,
    "reference" VARCHAR(255) NOT NULL,
    "text" TEXT NOT NULL,
    "version" VARCHAR(10) NOT NULL DEFAULT 'ESV',
    "language" VARCHAR(5) NOT NULL DEFAULT 'en',
    "book" VARCHAR(50) NOT NULL,
    "chapter" INTEGER NOT NULL,
    "verse_start" INTEGER NOT NULL,
    "verse_end" INTEGER,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "is_public" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,

    CONSTRAINT "passages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "passage_highlights" (
    "id" TEXT NOT NULL,
    "passage_id" TEXT NOT NULL,
    "text" TEXT,
    "color" VARCHAR(20) NOT NULL DEFAULT 'yellow',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "passage_highlights_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "passage_tags" (
    "id" TEXT NOT NULL,
    "passage_id" TEXT NOT NULL,
    "tag" VARCHAR(100) NOT NULL,

    CONSTRAINT "passage_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topics" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "is_public" BOOLEAN NOT NULL DEFAULT true,
    "parent_topic_id" TEXT,
    "color" VARCHAR(7) NOT NULL DEFAULT '#4285F4',
    "icon" VARCHAR(50) NOT NULL DEFAULT 'tag',
    "original_user_id" TEXT,
    "copied_from_user_id" TEXT,
    "attribution_notes" TEXT,
    "copied_at" TIMESTAMP(3),

    CONSTRAINT "topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topic_passages" (
    "topic_id" TEXT NOT NULL,
    "passage_id" TEXT NOT NULL,

    CONSTRAINT "topic_passages_pkey" PRIMARY KEY ("topic_id","passage_id")
);

-- CreateTable
CREATE TABLE "topic_shares" (
    "id" TEXT NOT NULL,
    "topic_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "permission" VARCHAR(10) NOT NULL DEFAULT 'view',
    "added_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "topic_shares_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_passages" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "passage_id" TEXT NOT NULL,
    "saved_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "is_favorite" BOOLEAN NOT NULL DEFAULT false,
    "privacy" VARCHAR(10) NOT NULL DEFAULT 'public',

    CONSTRAINT "user_passages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_passage_highlights" (
    "id" TEXT NOT NULL,
    "user_passage_id" TEXT NOT NULL,
    "text" TEXT,
    "color" VARCHAR(20) NOT NULL DEFAULT 'yellow',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_passage_highlights_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_passage_tags" (
    "id" TEXT NOT NULL,
    "user_passage_id" TEXT NOT NULL,
    "tag" VARCHAR(100) NOT NULL,

    CONSTRAINT "user_passage_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_passage_topics" (
    "user_passage_id" TEXT NOT NULL,
    "topic_id" TEXT NOT NULL,

    CONSTRAINT "user_passage_topics_pkey" PRIMARY KEY ("user_passage_id","topic_id")
);

-- CreateTable
CREATE TABLE "user_topics" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "topic_id" TEXT NOT NULL,
    "is_public" BOOLEAN NOT NULL DEFAULT false,
    "is_shared" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "message" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "related_entity_id" TEXT,
    "related_entity_type" TEXT,
    "sender_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "link" VARCHAR(255),

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "passages_reference_idx" ON "passages"("reference");

-- CreateIndex
CREATE INDEX "passages_book_chapter_verse_start_idx" ON "passages"("book", "chapter", "verse_start");

-- CreateIndex
CREATE UNIQUE INDEX "passage_tags_passage_id_tag_key" ON "passage_tags"("passage_id", "tag");

-- CreateIndex
CREATE INDEX "topics_name_idx" ON "topics"("name");

-- CreateIndex
CREATE INDEX "topics_created_by_idx" ON "topics"("created_by");

-- CreateIndex
CREATE UNIQUE INDEX "topic_shares_topic_id_user_id_key" ON "topic_shares"("topic_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_passages_user_id_passage_id_key" ON "user_passages"("user_id", "passage_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_passage_tags_user_passage_id_tag_key" ON "user_passage_tags"("user_passage_id", "tag");

-- CreateIndex
CREATE UNIQUE INDEX "user_topics_user_id_topic_id_key" ON "user_topics"("user_id", "topic_id");

-- CreateIndex
CREATE INDEX "notifications_user_id_created_at_idx" ON "notifications"("user_id", "created_at" DESC);

-- AddForeignKey
ALTER TABLE "passages" ADD CONSTRAINT "passages_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "passage_highlights" ADD CONSTRAINT "passage_highlights_passage_id_fkey" FOREIGN KEY ("passage_id") REFERENCES "passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "passage_tags" ADD CONSTRAINT "passage_tags_passage_id_fkey" FOREIGN KEY ("passage_id") REFERENCES "passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topics" ADD CONSTRAINT "topics_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topics" ADD CONSTRAINT "topics_parent_topic_id_fkey" FOREIGN KEY ("parent_topic_id") REFERENCES "topics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_passages" ADD CONSTRAINT "topic_passages_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_passages" ADD CONSTRAINT "topic_passages_passage_id_fkey" FOREIGN KEY ("passage_id") REFERENCES "passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_shares" ADD CONSTRAINT "topic_shares_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topic_shares" ADD CONSTRAINT "topic_shares_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_passages" ADD CONSTRAINT "user_passages_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_passages" ADD CONSTRAINT "user_passages_passage_id_fkey" FOREIGN KEY ("passage_id") REFERENCES "passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_passage_highlights" ADD CONSTRAINT "user_passage_highlights_user_passage_id_fkey" FOREIGN KEY ("user_passage_id") REFERENCES "user_passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_passage_tags" ADD CONSTRAINT "user_passage_tags_user_passage_id_fkey" FOREIGN KEY ("user_passage_id") REFERENCES "user_passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_passage_topics" ADD CONSTRAINT "user_passage_topics_user_passage_id_fkey" FOREIGN KEY ("user_passage_id") REFERENCES "user_passages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_passage_topics" ADD CONSTRAINT "user_passage_topics_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_topics" ADD CONSTRAINT "user_topics_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_topics" ADD CONSTRAINT "user_topics_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
