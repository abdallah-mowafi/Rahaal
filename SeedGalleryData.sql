-- إضافة بيانات تجريبية للمعرض
-- Add sample gallery data

-- إضافة صفحة "من نحن" إذا لم تكن موجودة
IF NOT EXISTS (SELECT 1 FROM Pages WHERE Slug = 'about')
BEGIN
    INSERT INTO Pages (Title, Content, Slug)
    VALUES (
        N'من نحن',
        N'مرحباً بكم في موقع الدراسة في مصر

نحن منصة تعليمية متخصصة في مساعدة الطلاب الدوليين للدراسة في الجامعات المصرية المرموقة.

رؤيتنا:
أن نكون الجسر الذي يربط بين الطلاب الدوليين والتعليم العالي المتميز في مصر.

رسالتنا:
نقدم خدمات شاملة ومتكاملة لتسهيل رحلة الطلاب التعليمية من التقديم حتى التخرج.

خدماتنا:
- استشارات تعليمية مجانية
- مساعدة في اختيار التخصص المناسب
- متابعة إجراءات القبول
- الدعم الأكاديمي والإداري',
        'about'
    );
END

-- إضافة صور المعرض
IF NOT EXISTS (SELECT 1 FROM GalleryImages)
BEGIN
    INSERT INTO GalleryImages (ImagePath, ThumbnailPath, Caption, SortOrder, IsActive, CreatedAt, UpdatedAt)
    VALUES 
    ('/images/uni1.jpeg', '/images/uni1.jpeg', N'جامعة القاهرة - إحدى أعرق الجامعات في الشرق الأوسط', 1, 1, GETDATE(), GETDATE()),
    ('/images/uni2.jpeg', '/images/uni2.jpeg', N'جامعة الأزهر - منارة العلم والمعرفة الإسلامية', 2, 1, GETDATE(), GETDATE()),
    ('/images/uni3.jpeg', '/images/uni3.jpeg', N'الجامعة الأمريكية بالقاهرة - تعليم عالمي بمعايير دولية', 3, 1, GETDATE(), GETDATE()),
    ('/images/uni4.jpeg', '/images/uni4.jpeg', N'جامعة عين شمس - رائدة في التعليم والبحث العلمي', 4, 1, GETDATE(), GETDATE()),
    ('/images/uni5.jpeg', '/images/uni5.jpeg', N'جامعة الإسكندرية - عروس البحر المتوسط', 5, 1, GETDATE(), GETDATE()),
    ('/images/uni6.webp', '/images/uni6.webp', N'جامعة أسيوط - صرح تعليمي في صعيد مصر', 6, 1, GETDATE(), GETDATE()),
    ('/images/uni7.jpeg', '/images/uni7.jpeg', N'جامعة المنصورة - تميز أكاديمي وبحثي', 7, 1, GETDATE(), GETDATE()),
    ('/images/uni8.jpeg', '/images/uni8.jpeg', N'جامعة طنطا - جودة التعليم والابتكار', 8, 1, GETDATE(), GETDATE()),
    ('/images/uni9.jpeg', '/images/uni9.jpeg', N'جامعة الزقازيق - تاريخ عريق ومستقبل مشرق', 9, 1, GETDATE(), GETDATE()),
    ('/images/uni10.jpeg', '/images/uni10.jpeg', N'جامعة المنيا - تعليم متميز في قلب مصر', 10, 1, GETDATE(), GETDATE()),
    ('/images/uni11.jpeg', '/images/uni11.jpeg', N'جامعة بنها - نحو آفاق جديدة في التعليم', 11, 1, GETDATE(), GETDATE()),
    ('/images/students.png', '/images/students.png', N'طلابنا - فخر المستقبل ونجوم الغد', 12, 1, GETDATE(), GETDATE());
END

-- إضافة بعض التعليقات التجريبية
IF NOT EXISTS (SELECT 1 FROM Testimonials)
BEGIN
    INSERT INTO Testimonials (Name, Content, Rating, IsApproved, CreatedAt)
    VALUES 
    (N'أحمد محمد', N'تجربة رائعة مع الموقع، ساعدني كثيراً في اختيار الجامعة المناسبة والحصول على القبول.', 5, 1, GETDATE()),
    (N'فاطمة علي', N'خدمة ممتازة ومتابعة مستمرة، أنصح جميع الطلاب بالتعامل معهم.', 5, 1, GETDATE()),
    (N'محمد حسن', N'فريق محترف ومتعاون، جعلوا رحلتي التعليمية سهلة وممتعة.', 4, 1, GETDATE()),
    (N'سارة أحمد', N'شكراً لكم على الدعم المستمر والمساعدة في جميع الإجراءات.', 5, 1, GETDATE());
END

PRINT 'تم إضافة البيانات التجريبية بنجاح!'
PRINT 'Sample data added successfully!'