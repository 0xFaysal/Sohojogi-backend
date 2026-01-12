-- Seed data for Bangladesh administrative divisions
-- This file populates divisions, districts, thanas, and post_offices tables

-- First, clear existing data (in reverse order due to foreign keys)
TRUNCATE post_offices, thanas, districts, divisions RESTART IDENTITY CASCADE;

-- =====================
-- 1. Insert Divisions (8 divisions of Bangladesh)
-- =====================
INSERT INTO divisions (id, division_name, division_name_bn, division_code) VALUES
(1, 'Dhaka', 'ঢাকা', 'DHK'),
(2, 'Chattogram', 'চট্টগ্রাম', 'CTG'),
(3, 'Rajshahi', 'রাজশাহী', 'RAJ'),
(4, 'Khulna', 'খুলনা', 'KHL'),
(5, 'Barishal', 'বরিশাল', 'BAR'),
(6, 'Sylhet', 'সিলেট', 'SYL'),
(7, 'Rangpur', 'রংপুর', 'RNG'),
(8, 'Mymensingh', 'ময়মনসিংহ', 'MYM');

-- Reset sequence
SELECT setval('divisions_id_seq', (SELECT MAX(id) FROM divisions));

-- =====================
-- 2. Insert Districts (64 districts)
-- =====================
-- Dhaka Division Districts
INSERT INTO districts (id, division_id, district_name, district_name_bn, district_code) VALUES
(1, 1, 'Dhaka', 'ঢাকা', 'DHK'),
(2, 1, 'Gazipur', 'গাজীপুর', 'GAZ'),
(3, 1, 'Narayanganj', 'নারায়ণগঞ্জ', 'NRG'),
(4, 1, 'Tangail', 'টাঙ্গাইল', 'TNG'),
(5, 1, 'Kishoreganj', 'কিশোরগঞ্জ', 'KSH'),
(6, 1, 'Manikganj', 'মানিকগঞ্জ', 'MNK'),
(7, 1, 'Munshiganj', 'মুন্সিগঞ্জ', 'MNS'),
(8, 1, 'Narsingdi', 'নরসিংদী', 'NRS'),
(9, 1, 'Faridpur', 'ফরিদপুর', 'FRD'),
(10, 1, 'Gopalganj', 'গোপালগঞ্জ', 'GOP'),
(11, 1, 'Madaripur', 'মাদারীপুর', 'MAD'),
(12, 1, 'Rajbari', 'রাজবাড়ী', 'RJB'),
(13, 1, 'Shariatpur', 'শরীয়তপুর', 'SHP');

-- Chattogram Division Districts
INSERT INTO districts (id, division_id, district_name, district_name_bn, district_code) VALUES
(14, 2, 'Chattogram', 'চট্টগ্রাম', 'CTG'),
(15, 2, 'Coxs Bazar', 'কক্সবাজার', 'COX'),
(16, 2, 'Comilla', 'কুমিল্লা', 'CML'),
(17, 2, 'Feni', 'ফেনী', 'FEN'),
(18, 2, 'Brahmanbaria', 'ব্রাহ্মণবাড়িয়া', 'BRB'),
(19, 2, 'Noakhali', 'নোয়াখালী', 'NOK'),
(20, 2, 'Chandpur', 'চাঁদপুর', 'CND'),
(21, 2, 'Lakshmipur', 'লক্ষ্মীপুর', 'LKS'),
(22, 2, 'Rangamati', 'রাঙ্গামাটি', 'RGM'),
(23, 2, 'Bandarban', 'বান্দরবান', 'BND'),
(24, 2, 'Khagrachhari', 'খাগড়াছড়ি', 'KHG');

-- Rajshahi Division Districts
INSERT INTO districts (id, division_id, district_name, district_name_bn, district_code) VALUES
(25, 3, 'Rajshahi', 'রাজশাহী', 'RAJ'),
(26, 3, 'Bogura', 'বগুড়া', 'BOG'),
(27, 3, 'Pabna', 'পাবনা', 'PAB'),
(28, 3, 'Natore', 'নাটোর', 'NAT'),
(29, 3, 'Naogaon', 'নওগাঁ', 'NOG'),
(30, 3, 'Nawabganj', 'নবাবগঞ্জ', 'NAW'),
(31, 3, 'Sirajganj', 'সিরাজগঞ্জ', 'SRJ'),
(32, 3, 'Joypurhat', 'জয়পুরহাট', 'JOY');

-- Khulna Division Districts
INSERT INTO districts (id, division_id, district_name, district_name_bn, district_code) VALUES
(33, 4, 'Khulna', 'খুলনা', 'KHL'),
(34, 4, 'Jessore', 'যশোর', 'JES'),
(35, 4, 'Satkhira', 'সাতক্ষীরা', 'SAT'),
(36, 4, 'Kushtia', 'কুষ্টিয়া', 'KUS'),
(37, 4, 'Meherpur', 'মেহেরপুর', 'MEH'),
(38, 4, 'Chuadanga', 'চুয়াডাঙ্গা', 'CHU'),
(39, 4, 'Jhenaidah', 'ঝিনাইদহ', 'JHE'),
(40, 4, 'Magura', 'মাগুরা', 'MAG'),
(41, 4, 'Narail', 'নড়াইল', 'NRL'),
(42, 4, 'Bagerhat', 'বাগেরহাট', 'BAG');

-- Barishal Division Districts
INSERT INTO districts (id, division_id, district_name, district_name_bn, district_code) VALUES
(43, 5, 'Barishal', 'বরিশাল', 'BAR'),
(44, 5, 'Bhola', 'ভোলা', 'BHO'),
(45, 5, 'Patuakhali', 'পটুয়াখালী', 'PAT'),
(46, 5, 'Pirojpur', 'পিরোজপুর', 'PIR'),
(47, 5, 'Barguna', 'বরগুনা', 'BRG'),
(48, 5, 'Jhalokati', 'ঝালকাঠি', 'JHL');

-- Sylhet Division Districts
INSERT INTO districts (id, division_id, district_name, district_name_bn, district_code) VALUES
(49, 6, 'Sylhet', 'সিলেট', 'SYL'),
(50, 6, 'Moulvibazar', 'মৌলভীবাজার', 'MOL'),
(51, 6, 'Habiganj', 'হবিগঞ্জ', 'HAB'),
(52, 6, 'Sunamganj', 'সুনামগঞ্জ', 'SUN');

-- Rangpur Division Districts
INSERT INTO districts (id, division_id, district_name, district_name_bn, district_code) VALUES
(53, 7, 'Rangpur', 'রংপুর', 'RNG'),
(54, 7, 'Dinajpur', 'দিনাজপুর', 'DIN'),
(55, 7, 'Thakurgaon', 'ঠাকুরগাঁও', 'THK'),
(56, 7, 'Panchagarh', 'পঞ্চগড়', 'PAN'),
(57, 7, 'Nilphamari', 'নীলফামারী', 'NIL'),
(58, 7, 'Lalmonirhat', 'লালমনিরহাট', 'LAL'),
(59, 7, 'Kurigram', 'কুড়িগ্রাম', 'KUR'),
(60, 7, 'Gaibandha', 'গাইবান্ধা', 'GAI');

-- Mymensingh Division Districts
INSERT INTO districts (id, division_id, district_name, district_name_bn, district_code) VALUES
(61, 8, 'Mymensingh', 'ময়মনসিংহ', 'MYM'),
(62, 8, 'Jamalpur', 'জামালপুর', 'JAM'),
(63, 8, 'Sherpur', 'শেরপুর', 'SHR'),
(64, 8, 'Netrokona', 'নেত্রকোণা', 'NET');

-- Reset sequence
SELECT setval('districts_id_seq', (SELECT MAX(id) FROM districts));

-- =====================
-- 3. Insert Sample Thanas (Upazilas) - Major ones for testing
-- =====================
-- Dhaka District Thanas
INSERT INTO thanas (id, district_id, thana_name, thana_name_bn, thana_code, thana_type) VALUES
(1, 1, 'Dhanmondi', 'ধানমন্ডি', 'DMD', 'THANA'),
(2, 1, 'Mirpur', 'মিরপুর', 'MRP', 'THANA'),
(3, 1, 'Uttara', 'উত্তরা', 'UTR', 'THANA'),
(4, 1, 'Mohammadpur', 'মোহাম্মদপুর', 'MHP', 'THANA'),
(5, 1, 'Gulshan', 'গুলশান', 'GLS', 'THANA'),
(6, 1, 'Banani', 'বনানী', 'BNN', 'THANA'),
(7, 1, 'Tejgaon', 'তেজগাঁও', 'TJG', 'THANA'),
(8, 1, 'Motijheel', 'মতিঝিল', 'MTJ', 'THANA'),
(9, 1, 'Ramna', 'রমনা', 'RMN', 'THANA'),
(10, 1, 'Shahbag', 'শাহবাগ', 'SHB', 'THANA'),
(11, 1, 'Lalbagh', 'লালবাগ', 'LLB', 'THANA'),
(12, 1, 'Kotwali', 'কোতোয়ালি', 'KTL', 'THANA'),
(13, 1, 'Badda', 'বাড্ডা', 'BDD', 'THANA'),
(14, 1, 'Khilgaon', 'খিলগাঁও', 'KHG', 'THANA'),
(15, 1, 'Pallabi', 'পল্লবী', 'PLB', 'THANA');

-- Gazipur District Thanas
INSERT INTO thanas (id, district_id, thana_name, thana_name_bn, thana_code, thana_type) VALUES
(16, 2, 'Gazipur Sadar', 'গাজীপুর সদর', 'GZS', 'UPAZILA'),
(17, 2, 'Kaliakair', 'কালিয়াকৈর', 'KLK', 'UPAZILA'),
(18, 2, 'Sreepur', 'শ্রীপুর', 'SRP', 'UPAZILA'),
(19, 2, 'Kaliganj', 'কালীগঞ্জ', 'KGJ', 'UPAZILA'),
(20, 2, 'Tongi', 'টঙ্গী', 'TNG', 'THANA');

-- Narayanganj District Thanas
INSERT INTO thanas (id, district_id, thana_name, thana_name_bn, thana_code, thana_type) VALUES
(21, 3, 'Narayanganj Sadar', 'নারায়ণগঞ্জ সদর', 'NRS', 'UPAZILA'),
(22, 3, 'Siddhirganj', 'সিদ্ধিরগঞ্জ', 'SDG', 'UPAZILA'),
(23, 3, 'Rupganj', 'রূপগঞ্জ', 'RPG', 'UPAZILA'),
(24, 3, 'Sonargaon', 'সোনারগাঁও', 'SNG', 'UPAZILA'),
(25, 3, 'Bandar', 'বন্দর', 'BND', 'UPAZILA');

-- Chattogram District Thanas
INSERT INTO thanas (id, district_id, thana_name, thana_name_bn, thana_code, thana_type) VALUES
(26, 14, 'Kotwali', 'কোতোয়ালি', 'KTL', 'THANA'),
(27, 14, 'Pahartali', 'পাহাড়তলী', 'PHT', 'THANA'),
(28, 14, 'Panchlaish', 'পাঁচলাইশ', 'PCL', 'THANA'),
(29, 14, 'Double Mooring', 'ডবলমুরিং', 'DBM', 'THANA'),
(30, 14, 'Bakalia', 'বাকলিয়া', 'BKL', 'THANA'),
(31, 14, 'Chandgaon', 'চান্দগাঁও', 'CDG', 'THANA'),
(32, 14, 'Bayazid', 'বায়েজিদ', 'BYZ', 'THANA'),
(33, 14, 'Halishahar', 'হালিশহর', 'HLS', 'THANA');

-- Sylhet District Thanas
INSERT INTO thanas (id, district_id, thana_name, thana_name_bn, thana_code, thana_type) VALUES
(34, 49, 'Sylhet Sadar', 'সিলেট সদর', 'SLS', 'UPAZILA'),
(35, 49, 'South Surma', 'দক্ষিণ সুরমা', 'SSM', 'UPAZILA'),
(36, 49, 'Bishwanath', 'বিশ্বনাথ', 'BSN', 'UPAZILA'),
(37, 49, 'Golapganj', 'গোলাপগঞ্জ', 'GPG', 'UPAZILA'),
(38, 49, 'Jaintiapur', 'জৈন্তাপুর', 'JNT', 'UPAZILA');

-- Rajshahi District Thanas
INSERT INTO thanas (id, district_id, thana_name, thana_name_bn, thana_code, thana_type) VALUES
(39, 25, 'Rajshahi Sadar', 'রাজশাহী সদর', 'RJS', 'UPAZILA'),
(40, 25, 'Boalia', 'বোয়ালিয়া', 'BOL', 'THANA'),
(41, 25, 'Shah Makhdum', 'শাহ মখদুম', 'SHM', 'THANA'),
(42, 25, 'Rajpara', 'রাজপাড়া', 'RJP', 'THANA'),
(43, 25, 'Motihar', 'মতিহার', 'MTH', 'THANA');

-- Reset sequence
SELECT setval('thanas_id_seq', (SELECT MAX(id) FROM thanas));

-- =====================
-- 4. Insert Sample Post Offices
-- =====================
-- Dhanmondi area post offices
INSERT INTO post_offices (id, thana_id, post_office_name, post_office_name_bn, postal_code, post_office_type) VALUES
(1, 1, 'Dhanmondi', 'ধানমন্ডি', '1205', 'SPO'),
(2, 1, 'Jigatola', 'জিগাতলা', '1209', 'BPO'),
(3, 1, 'Shankar', 'শংকর', '1210', 'BPO');

-- Mirpur area post offices
INSERT INTO post_offices (id, thana_id, post_office_name, post_office_name_bn, postal_code, post_office_type) VALUES
(4, 2, 'Mirpur 1', 'মিরপুর ১', '1216', 'SPO'),
(5, 2, 'Mirpur 2', 'মিরপুর ২', '1217', 'BPO'),
(6, 2, 'Mirpur 10', 'মিরপুর ১০', '1218', 'BPO'),
(7, 2, 'Mirpur 11', 'মিরপুর ১১', '1219', 'BPO'),
(8, 2, 'Mirpur 12', 'মিরপুর ১২', '1220', 'BPO');

-- Uttara area post offices
INSERT INTO post_offices (id, thana_id, post_office_name, post_office_name_bn, postal_code, post_office_type) VALUES
(9, 3, 'Uttara Sector 3', 'উত্তরা সেক্টর ৩', '1230', 'SPO'),
(10, 3, 'Uttara Sector 6', 'উত্তরা সেক্টর ৬', '1231', 'BPO'),
(11, 3, 'Uttara Sector 10', 'উত্তরা সেক্টর ১০', '1232', 'BPO'),
(12, 3, 'Uttara Sector 13', 'উত্তরা সেক্টর ১৩', '1233', 'BPO');

-- Mohammadpur area post offices
INSERT INTO post_offices (id, thana_id, post_office_name, post_office_name_bn, postal_code, post_office_type) VALUES
(13, 4, 'Mohammadpur', 'মোহাম্মদপুর', '1207', 'SPO'),
(14, 4, 'Ring Road', 'রিং রোড', '1206', 'BPO'),
(15, 4, 'Adabor', 'আদাবর', '1208', 'BPO');

-- Gulshan area post offices
INSERT INTO post_offices (id, thana_id, post_office_name, post_office_name_bn, postal_code, post_office_type) VALUES
(16, 5, 'Gulshan 1', 'গুলশান ১', '1212', 'SPO'),
(17, 5, 'Gulshan 2', 'গুলশান ২', '1211', 'BPO'),
(18, 5, 'Niketan', 'নিকেতন', '1214', 'BPO');

-- Banani area post offices
INSERT INTO post_offices (id, thana_id, post_office_name, post_office_name_bn, postal_code, post_office_type) VALUES
(19, 6, 'Banani', 'বনানী', '1213', 'SPO'),
(20, 6, 'Banani DOHS', 'বনানী ডিওএইচএস', '1215', 'BPO');

-- Gazipur Sadar post offices
INSERT INTO post_offices (id, thana_id, post_office_name, post_office_name_bn, postal_code, post_office_type) VALUES
(21, 16, 'Gazipur GPO', 'গাজীপুর জিপিও', '1700', 'GPO'),
(22, 16, 'Joydebpur', 'জয়দেবপুর', '1701', 'SPO'),
(23, 16, 'Board Bazar', 'বোর্ড বাজার', '1702', 'BPO');

-- Tongi post offices
INSERT INTO post_offices (id, thana_id, post_office_name, post_office_name_bn, postal_code, post_office_type) VALUES
(24, 20, 'Tongi', 'টঙ্গী', '1710', 'SPO'),
(25, 20, 'Tongi EPZ', 'টঙ্গী ইপিজেড', '1711', 'BPO');

-- Narayanganj Sadar post offices
INSERT INTO post_offices (id, thana_id, post_office_name, post_office_name_bn, postal_code, post_office_type) VALUES
(26, 21, 'Narayanganj', 'নারায়ণগঞ্জ', '1400', 'GPO'),
(27, 21, 'Shaheednagar', 'শহীদনগর', '1401', 'BPO');

-- Chattogram Kotwali post offices
INSERT INTO post_offices (id, thana_id, post_office_name, post_office_name_bn, postal_code, post_office_type) VALUES
(28, 26, 'Chattogram GPO', 'চট্টগ্রাম জিপিও', '4000', 'GPO'),
(29, 26, 'New Market', 'নিউ মার্কেট', '4001', 'BPO'),
(30, 26, 'Station Road', 'স্টেশন রোড', '4002', 'BPO');

-- Sylhet Sadar post offices
INSERT INTO post_offices (id, thana_id, post_office_name, post_office_name_bn, postal_code, post_office_type) VALUES
(31, 34, 'Sylhet GPO', 'সিলেট জিপিও', '3100', 'GPO'),
(32, 34, 'Amberkhana', 'আম্বরখানা', '3102', 'BPO'),
(33, 34, 'Zindabazar', 'জিন্দাবাজার', '3103', 'BPO');

-- Rajshahi Sadar post offices
INSERT INTO post_offices (id, thana_id, post_office_name, post_office_name_bn, postal_code, post_office_type) VALUES
(34, 39, 'Rajshahi GPO', 'রাজশাহী জিপিও', '6000', 'GPO'),
(35, 39, 'Saheb Bazar', 'সাহেব বাজার', '6001', 'BPO');

-- Reset sequence
SELECT setval('post_offices_id_seq', (SELECT MAX(id) FROM post_offices));

-- Verify data
SELECT 'Divisions: ' || COUNT(*) FROM divisions;
SELECT 'Districts: ' || COUNT(*) FROM districts;
SELECT 'Thanas: ' || COUNT(*) FROM thanas;
SELECT 'Post Offices: ' || COUNT(*) FROM post_offices;
