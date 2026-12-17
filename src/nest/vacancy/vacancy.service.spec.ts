import { beforeEach, describe, expect, it, vi } from "vitest";
import { VacancyService } from "./vacancy.service";

describe("VacancyService", () => {
  const repository = {
    findCompanyByUserId: vi.fn(),
    create: vi.fn(),
  };
  let service: VacancyService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new VacancyService(repository as never);
    repository.findCompanyByUserId.mockResolvedValue({ id: 12 });
  });

  it("uses salaryFrom as an exact salary when salaryTo is omitted", async () => {
    repository.create.mockImplementation(async (data) => data);

    const result = await service.create(
      {
        title: "Developer",
        description: "Build software",
        location: "Remote",
        salaryFrom: 100000,
      },
      { id: 7 } as never,
    );

    expect(result).toMatchObject({
      salaryFrom: 100000,
      salaryTo: 100000,
    });
    expect(result).not.toHaveProperty("salary");
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        salaryFrom: 100000,
        salaryTo: 100000,
      }),
    );
  });
});
