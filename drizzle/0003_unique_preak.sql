CREATE TABLE `grinder_houses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`address` varchar(320) NOT NULL,
	`postalCode` varchar(16) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(32) NOT NULL,
	`preferredContact` enum('phone','email','text') NOT NULL,
	`snowAreas` text NOT NULL,
	`notes` text,
	`active` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `grinder_houses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `grinder_jobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`houseId` int NOT NULL,
	`snowDate` timestamp NOT NULL,
	`status` enum('offered','accepted','declined','assigned','shoveled','cancelled') NOT NULL DEFAULT 'offered',
	`responseToken` varchar(96) NOT NULL,
	`assignedTo` int,
	`workerNotes` text,
	`customerResponseAt` timestamp,
	`completedAt` timestamp,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `grinder_jobs_id` PRIMARY KEY(`id`),
	CONSTRAINT `grinder_jobs_responseToken_unique` UNIQUE(`responseToken`)
);
