import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { MockDbService } from '../common/services/mock-db.service';
import { ModelRecord } from '../common/domain.types';

@Injectable()
export class ModelsService {
  constructor(private readonly db: MockDbService) {}

  list(query: Record<string, string>) {
    const page = Math.max(1, Number(query.page ?? 1));
    const limit = Math.max(1, Number(query.limit ?? 20));
    const search = (query.search ?? '').toLowerCase();
    const category = query.category?.toLowerCase();
    const lab = query.lab?.toLowerCase();
    const minRating = Number(query.minRating ?? 0);
    const maxPrice = Number(query.maxPrice ?? Number.POSITIVE_INFINITY);

    const filtered = this.db.getModels().filter((model) => {
      const matchesSearch =
        !search ||
        model.name.toLowerCase().includes(search) ||
        model.description.toLowerCase().includes(search) ||
        model.tags.some((tag) => tag.toLowerCase().includes(search));
      const matchesCategory =
        !category || model.category.some((item) => item.toLowerCase() === category);
      const matchesLab = !lab || model.lab.toLowerCase() === lab;
      const price = Math.max(model.inputPricePer1M, model.outputPricePer1M);
      const matchesPrice = price <= maxPrice;
      const matchesRating = model.rating >= minRating;

      return matchesSearch && matchesCategory && matchesLab && matchesPrice && matchesRating;
    });

    const total = filtered.length;
    const paginated = filtered.slice((page - 1) * limit, page * limit);
    return {
      data: paginated,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  getModel(modelId: string) {
    const model = this.db.getModels().find((item) => item.modelId === modelId);
    if (!model) {
      throw new NotFoundException('Model not found');
    }

    return model;
  }

  compare(ids: string) {
    if (!ids) {
      throw new BadRequestException('ids query parameter is required');
    }

    const selected = ids
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean)
      .slice(0, 3)
      .map((id) => this.getModel(id));

    return { models: selected };
  }

  getLabs() {
    const labs = new Map<string, { lab: string; count: number; icon: string }>();
    for (const model of this.db.getModels()) {
      const current = labs.get(model.lab) ?? { lab: model.lab, count: 0, icon: model.labIcon };
      current.count += 1;
      current.icon = model.labIcon;
      labs.set(model.lab, current);
    }
    return [...labs.values()].sort((a, b) => b.count - a.count);
  }

  getTrending() {
    return this.db
      .getModels()
      .filter((model) => model.isTrending)
      .slice(0, 6);
  }

  getFeatured() {
    return this.db
      .getModels()
      .filter((model) => model.isFeatured)
      .slice(0, 6);
  }

  recommend(body: {
    useCase: string;
    audience: string;
    experience: string;
    promptText?: string;
    sessionId?: string;
  }) {
    const models = this.db.getModels();
    const scored = models.map((model) => {
      const useCaseScore = model.useCases.includes(body.useCase) ? 40 : 0;
      const priceScore =
        body.audience === 'customers' || body.audience === 'company'
          ? model.isFree
            ? 25
            : Math.max(10, 25 - Math.round(Math.max(model.inputPricePer1M, model.outputPricePer1M)))
          : 25;
      const speedScore =
        body.experience === 'beginner' ? (model.speed === 'fast' ? 20 : 10) : 20;
      const ratingBonus = (model.rating / 5) * 15;
      const promptScore = body.promptText ? Math.min(10, Math.ceil(body.promptText.length / 250)) : 0;
      const total = useCaseScore + priceScore + speedScore + ratingBonus + promptScore;
      const reason = [
        useCaseScore > 0 ? `Matches ${body.useCase} workflows` : 'Broad general-purpose fit',
        model.isFree ? 'Budget-friendly access' : 'Tiered pricing available',
        model.speed === 'fast' ? 'Fast responses' : 'Balanced quality and speed',
      ]
        .filter(Boolean)
        .slice(0, 2)
        .join(' - ');

      return {
        model,
        score: Number(total.toFixed(1)),
        reason,
      };
    });

    return {
      recommendations: scored.sort((a, b) => b.score - a.score).slice(0, 3),
    };
  }

  getById(modelId: string): ModelRecord | null {
    return this.db.getModels().find((item) => item.modelId === modelId) ?? null;
  }
}
