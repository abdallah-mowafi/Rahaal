-- إضافة صفحة "من نحن"
DELETE FROM Pages WHERE Slug = 'about';
INSERT INTO Pages (Title, Content, Slug) VALUES (
    N'من نحن',
    N'<div class="about-content">
    <section class="platform-intro mb-5">
        <div class="typing-animation" data-text="مرحباً بكم في منصة الدراسة في مصر - بوابتكم نحو التعليم العالي المتميز">
            <h2 class="display-6 mb-4 text-primary"></h2>
        </div>
        <p class="lead mb-4">نحن منصة تعليمية رائدة متخصصة في تسهيل رحلة الطلاب الدوليين للالتحاق بأعرق الجامعات المصرية والحصول على تعليم عالي الجودة في بيئة ثقافية غنية ومتنوعة.</p>
        <p class="mb-4">تأسست منصتنا بهدف سد الفجوة بين الطلاب الطموحين حول العالم والفرص التعليمية المتميزة المتاحة في جمهورية مصر العربية، حيث نوفر خدمات شاملة ومتكاملة تغطي جميع جوانب العملية التعليمية.</p>
    </section>

    <section class="our-services mb-5">
        <h2 class="h3 mb-4 text-center">خدماتنا المتميزة</h2>
        <div class="row g-4">
            <div class="col-md-6">
                <div class="service-card h-100 p-4 border rounded-3 shadow-sm">
                    <div class="service-icon mb-3">
                        <i class="bi bi-mortarboard-fill text-primary fs-2"></i>
                    </div>
                    <h4 class="h5 mb-3">تسهيل القبول الجامعي</h4>
                    <p>نقدم إرشادات شاملة ودعماً متخصصاً لاختيار التخصص المناسب والجامعة الأنسب وفقاً لأهدافكم الأكاديمية والمهنية.</p>
                </div>
            </div>
            <div class="col-md-6">
                <div class="service-card h-100 p-4 border rounded-3 shadow-sm">
                    <div class="service-icon mb-3">
                        <i class="bi bi-file-earmark-check-fill text-success fs-2"></i>
                    </div>
                    <h4 class="h5 mb-3">معالجة الطلبات وإدارتها</h4>
                    <p>نوفر نظاماً متطوراً لإدارة طلبات الالتحاق ومتابعة حالتها، مع ضمان دقة المعلومات وسرعة المعالجة.</p>
                </div>
            </div>
            <div class="col-md-6">
                <div class="service-card h-100 p-4 border rounded-3 shadow-sm">
                    <div class="service-icon mb-3">
                        <i class="bi bi-headset text-info fs-2"></i>
                    </div>
                    <h4 class="h5 mb-3">الدعم والتواصل المستمر</h4>
                    <p>فريق دعم متخصص متاح على مدار الساعة لتقديم المساعدة والإجابة على استفساراتكم في جميع مراحل رحلتكم التعليمية.</p>
                </div>
            </div>
            <div class="col-md-6">
                <div class="service-card h-100 p-4 border rounded-3 shadow-sm">
                    <div class="service-icon mb-3">
                        <i class="bi bi-globe text-warning fs-2"></i>
                    </div>
                    <h4 class="h5 mb-3">منصة متعددة اللغات</h4>
                    <p>نوفر خدماتنا بثلاث لغات (العربية، الإنجليزية، والفرنسية) لضمان وصول أوسع وتواصل أفضل مع الطلاب من مختلف الجنسيات.</p>
                </div>
            </div>
        </div>
    </section>

    <section class="vision-mission mb-5">
        <div class="row g-4">
            <div class="col-lg-6">
                <div class="vision-card p-4 bg-primary bg-opacity-10 rounded-3 h-100">
                    <div class="d-flex align-items-center mb-3">
                        <i class="bi bi-eye-fill text-primary fs-3 me-3"></i>
                        <h3 class="h4 mb-0">رؤيتنا</h3>
                    </div>
                    <p class="mb-0">أن نكون المنصة الرائدة عالمياً في ربط الطلاب الدوليين بالتعليم العالي المصري المتميز، وأن نساهم في بناء جيل من المتعلمين المؤهلين القادرين على المساهمة في التنمية المستدامة لمجتمعاتهم.</p>
                </div>
            </div>
            <div class="col-lg-6">
                <div class="mission-card p-4 bg-success bg-opacity-10 rounded-3 h-100">
                    <div class="d-flex align-items-center mb-3">
                        <i class="bi bi-target text-success fs-3 me-3"></i>
                        <h3 class="h4 mb-0">رسالتنا</h3>
                    </div>
                    <p class="mb-0">نلتزم بتقديم خدمات تعليمية متكاملة وعالية الجودة، وتسهيل عملية الالتحاق بالجامعات المصرية، وتوفير بيئة داعمة تمكن الطلاب من تحقيق أهدافهم الأكاديمية والمهنية بكفاءة وتميز.</p>
                </div>
            </div>
        </div>
    </section>

    <section class="why-choose-us">
        <h2 class="h3 mb-4 text-center">لماذا تختار منصتنا؟</h2>
        <div class="row g-3">
            <div class="col-md-4">
                <div class="advantage-item text-center p-3">
                    <div class="advantage-icon mb-3">
                        <i class="bi bi-award-fill text-warning fs-1"></i>
                    </div>
                    <h5>خبرة متميزة</h5>
                    <p class="small text-muted">سنوات من الخبرة في مجال التعليم العالي والقبول الجامعي</p>
                </div>
            </div>
            <div class="col-md-4">
                <div class="advantage-item text-center p-3">
                    <div class="advantage-icon mb-3">
                        <i class="bi bi-shield-check-fill text-success fs-1"></i>
                    </div>
                    <h5>موثوقية عالية</h5>
                    <p class="small text-muted">شراكات رسمية مع الجامعات المصرية المعتمدة</p>
                </div>
            </div>
            <div class="col-md-4">
                <div class="advantage-item text-center p-3">
                    <div class="advantage-icon mb-3">
                        <i class="bi bi-people-fill text-info fs-1"></i>
                    </div>
                    <h5>دعم شخصي</h5>
                    <p class="small text-muted">مرافقة شخصية لكل طالب في رحلته التعليمية</p>
                </div>
            </div>
        </div>
    </section>
</div>',
    'about'
);

-- إضافة صور المعرض
DELETE FROM GalleryImages;
INSERT INTO GalleryImages (ImagePath, ThumbnailPath, Caption, CaptionAr, CaptionEn, CaptionFr, SortOrder, FileSize, Width, Height, CreatedAt) VALUES 
('/images/uni1.jpeg', '/images/uni1.jpeg', N'جامعة القاهرة', N'جامعة القاهرة - إحدى أعرق الجامعات', N'Cairo University - Historic institution', N'Université du Caire - Institution historique', 1, 150000, 800, 600, GETDATE()),
('/images/uni2.jpeg', '/images/uni2.jpeg', N'جامعة الأزهر', N'جامعة الأزهر - منارة العلم الإسلامي', N'Al-Azhar University - Islamic learning center', N'Université Al-Azhar - Centre d''apprentissage islamique', 2, 140000, 800, 600, GETDATE()),
('/images/uni3.jpeg', '/images/uni3.jpeg', N'الجامعة الأمريكية', N'الجامعة الأمريكية بالقاهرة', N'American University in Cairo', N'Université américaine du Caire', 3, 160000, 800, 600, GETDATE()),
('/images/uni4.jpeg', '/images/uni4.jpeg', N'جامعة عين شمس', N'جامعة عين شمس - رائدة التعليم', N'Ain Shams University - Education pioneer', N'Université Ain Shams - Pionnière de l''éducation', 4, 155000, 800, 600, GETDATE()),
('/images/uni5.jpeg', '/images/uni5.jpeg', N'جامعة الإسكندرية', N'جامعة الإسكندرية - عروس البحر المتوسط', N'Alexandria University - Mediterranean pearl', N'Université d''Alexandrie - Perle méditerranéenne', 5, 145000, 800, 600, GETDATE()),
('/images/students.png', '/images/students.png', N'طلابنا المتميزون', N'طلابنا - فخر المستقبل', N'Our Students - Future pride', N'Nos étudiants - Fierté future', 6, 200000, 800, 600, GETDATE());

-- إضافة تعليقات تجريبية
DELETE FROM Testimonials;
INSERT INTO Testimonials (Name, Content, Rating, Approved, CreatedAt) VALUES 
(N'أحمد محمد', N'تجربة رائعة مع الموقع، ساعدني كثيراً في اختيار الجامعة المناسبة.', 5, 1, GETDATE()),
(N'فاطمة علي', N'خدمة ممتازة ومتابعة مستمرة، أنصح جميع الطلاب بالتعامل معهم.', 5, 1, GETDATE()),
(N'محمد حسن', N'فريق محترف ومتعاون، جعلوا رحلتي التعليمية سهلة وممتعة.', 4, 1, GETDATE());

PRINT 'تم إضافة البيانات بنجاح!';