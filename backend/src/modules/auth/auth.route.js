import { Router } from 'express';

import { validate } from '../../middlewares/validate.middleware.js';

import {
    signInSchema,
    signUpSchema
} from '../../validators/auth.schema.js';

import { AppError } from '../../utils/appError.util.js';

import * as controller from './auth.controller.js';

const router = Router();

function checkOrigin(req, res, next) {
    const origin = req.get('Origin');

    const allowedOrigin =
        process.env.CLIENT_URL ||
        'http://localhost:5173';

    if (origin && origin !== allowedOrigin) {
        return next(
            new AppError(
                'Nguồn yêu cầu không được phép.',
                403
            )
        );
    }

    next();
}

// Giữ nguyên route signup cho bài cá nhân.
router.post(
    '/signup',
    validate(signUpSchema),
    controller.signup
);

router.post(
    '/signin',
    checkOrigin,
    validate(signInSchema),
    controller.signin
);

router.post(
    '/refresh',
    checkOrigin,
    controller.refresh
);

router.post(
    '/logout',
    checkOrigin,
    controller.logout
);

export default router;