import { ForbiddenException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReviewService } from "./review.service";

describe("ReviewService", () => {
  const repository = {
    findApplicant: vi.fn(),
    findCompany: vi.fn(),
    findExisting: vi.fn(),
    findById: vi.fn(),
    findMy: vi.fn(),
    findAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  let service: ReviewService;
  const applicant = {
    id: 10,
    email: "user@example.com",
    role: "applicant" as const,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ReviewService(repository as never);
  });

  it("lists only the authenticated applicant reviews", async () => {
    repository.findApplicant.mockResolvedValue({
      id: 20,
      userId: applicant.id,
    });
    repository.findMy.mockResolvedValue([
      {
        id: 30,
        companyId: 40,
        rating: 5,
        comment: "Great",
        seeker: { userId: applicant.id },
      },
    ]);

    await expect(service.my(applicant)).resolves.toMatchObject([
      {
        id: 30,
        authorId: applicant.id,
        text: "Great",
      },
    ]);
    expect(repository.findMy).toHaveBeenCalledWith(applicant.id);
  });

  it("rejects review updates from anyone other than the author or admin", async () => {
    repository.findById.mockResolvedValue({ id: 30, seekerId: 99 });
    repository.findApplicant.mockResolvedValue({
      id: 20,
      userId: applicant.id,
    });

    await expect(
      service.update(30, { text: "Changed" }, applicant),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it("allows the review author to update their review", async () => {
    repository.findById.mockResolvedValue({ id: 30, seekerId: 20 });
    repository.findApplicant.mockResolvedValue({
      id: 20,
      userId: applicant.id,
    });
    repository.update.mockResolvedValue({
      id: 30,
      companyId: 40,
      rating: 4,
      comment: "Updated",
      seeker: { userId: applicant.id },
    });

    await expect(
      service.update(30, { rating: 4, text: "Updated" }, applicant),
    ).resolves.toMatchObject({
      authorId: applicant.id,
      text: "Updated",
      rating: 4,
    });
    expect(repository.update).toHaveBeenCalledWith(30, {
      rating: 4,
      comment: "Updated",
    });
  });

  it("returns not found when requesting reviews for a missing applicant profile", async () => {
    repository.findApplicant.mockResolvedValue(null);

    await expect(service.my(applicant)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repository.findMy).not.toHaveBeenCalled();
  });
});
