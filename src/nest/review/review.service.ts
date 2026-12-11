import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { AuthUser } from "../common/auth";
import { ReviewRepository } from "./review.repository";

@Injectable()
export class ReviewService {
  constructor(private repo: ReviewRepository) {}
  async list() {
    const reviews = await this.repo.findAll();
    return reviews.map((r: any) => this.toFrontend(r));
  }
  async my(user: AuthUser) {
    const applicant = await this.repo.findApplicant(user.id);
    if (!applicant) throw new NotFoundException("Профиль соискателя не найден");
    return (await this.repo.findMy(user.id)).map((r: any) =>
      this.toFrontend(r),
    );
  }
  findByCompany(companyId: number) {
    return this.repo.findByCompany(companyId);
  }
  async create(body: any, user: AuthUser) {
    const applicant = await this.repo.findApplicant(user.id);
    if (!applicant) throw new NotFoundException("Профиль соискателя не найден");
    const company = await this.repo.findCompany(Number(body.companyId));
    if (!company) throw new NotFoundException("Компания не найдена");
    const rating = Number(body.rating);
    const comment = body.comment ?? body.text;
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !comment)
      throw new BadRequestException(
        "Оценка должна быть от 1 до 5, комментарий обязателен",
      );
    if (await this.repo.findExisting(company.id, applicant.id))
      throw new ConflictException("Вы уже оставляли отзыв об этой компании");
    try {
      return await this.repo.create({
        companyId: company.id,
        seekerId: applicant.id,
        rating,
        comment,
      });
    } catch (e: any) {
      if (e.code === "P2002")
        throw new ConflictException("Вы уже оставляли отзыв об этой компании");
      throw e;
    }
  }
  async update(id: number, body: any, user: AuthUser) {
    const found = await this.repo.findById(id);
    if (!found) throw new NotFoundException("Отзыв не найден");
    if (user.role === "applicant") {
      const applicant = await this.repo.findApplicant(user.id);
      if (!applicant || applicant.id !== found.seekerId) {
        throw new ForbiddenException("Можно изменять только свои отзывы");
      }
    }
    const data: { rating?: number; comment?: string } = {};
    if (body.rating !== undefined) {
      const rating = Number(body.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new BadRequestException("Оценка должна быть от 1 до 5");
      }
      data.rating = rating;
    }
    const comment = body.comment ?? body.text;
    if (comment !== undefined) {
      if (typeof comment !== "string" || !comment.trim()) {
        throw new BadRequestException("Комментарий обязателен");
      }
      data.comment = comment;
    }
    return this.toFrontend(await this.repo.update(id, data));
  }
  async delete(id: number, user: AuthUser) {
    const found = await this.repo.findById(id);
    if (!found) throw new NotFoundException("Отзыв не найден");
    if (user.role === "applicant") {
      const applicant = await this.repo.findApplicant(user.id);
      if (!applicant || applicant.id !== found.seekerId)
        throw new ForbiddenException("Можно удалять только свои отзывы");
    }
    await this.repo.delete(id);
    return { ok: true };
  }
  private toFrontend(review: any) {
    return {
      id: review.id,
      companyId: review.companyId,
      authorId: review.seeker?.userId ?? null,
      userId: review.seeker?.userId ?? null,
      rating: review.rating,
      text: review.comment,
      comment: review.comment,
      createdAt: review.createdAt,
    };
  }
}
