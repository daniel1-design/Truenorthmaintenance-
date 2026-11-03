CREATE TABLE `worker_access` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`status` enum('pending','approved','denied') NOT NULL DEFAULT 'pending',
	`requestedAt` timestamp NOT NULL DEFAULT (now()),
	`reviewedAt` timestamp,
	`reviewedBy` int,
	CONSTRAINT `worker_access_id` PRIMARY KEY(`id`),
	CONSTRAINT `worker_access_userId_unique` UNIQUE(`userId`)
);
