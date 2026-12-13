-- Seeder: rifa_seeder (8 registros)
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;
SET NAMES utf8mb4;

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

INSERT INTO `rifa` (`rifaId`, `usuarioCreadorId`, `rifaSolicitadaId`, `causaId`, `nombre`, `descripcion`, `precioTicket`, `cantidadTickets`, `fechaInicio`, `fechaFin`, `estado`) VALUES (1,3,NULL,1,'Gran Rifa Pro Albergue','Rifa solidaria con excelentes premios tecnológicos y canastas familiares.',20.00,100,'2026-11-11 07:10:41.353','2026-11-26 07:10:41.353','ACTIVA'),(2,3,NULL,2,'Rifa Tecnológica Esperanza','Apoya el comedor escolar participando por una tablet de última generación.',15.00,50,'2026-11-11 19:10:41.353','2026-11-22 07:10:41.353','ACTIVA'),(3,3,NULL,1,'Rifa Inaugural Solidaria (Finalizada)','Edición cerrada con ganador oficial verificado.',10.00,20,'2026-11-02 07:10:41.353','2026-11-11 07:10:41.353','FINALIZADA'),(4,6,NULL,5,'Kit Médico y Hogar Pro-Salud','Últimas horas para sumarte a las brigadas médicas móviles en barrios de Santa Cruz y ganar premios para tu hogar.',25.00,80,'2026-11-07 08:49:36.975','2026-11-20 16:43:05.320','ACTIVA'),(5,3,NULL,6,'Rifa Gamer y Robótica Educativa','Impulsa talleres gratuitos de programación y robótica escolar participando por equipamiento gamer.',15.00,100,'2026-11-08 08:49:36.975','2026-11-22 16:43:05.321','ACTIVA'),(6,6,NULL,4,'Gran Campaña Hogar Abuelos del Oriente','Ayúdanos a renovar camas ortopédicas y sesiones de fisioterapia para 38 adultos mayores.',30.00,60,'2026-11-09 08:49:36.975','2026-11-18 08:49:36.975','EXTENDIDA'),(7,6,NULL,3,'Eco-Rifa Chiquitanía Viva','Cada ticket financia plantines nativos y equipamiento comunitario para brigadas de reforestación.',10.00,100,'2026-11-11 08:49:36.975','2026-11-23 08:49:36.975','ACTIVA'),(8,6,NULL,6,'Rifa Solidaria Educación Digital 2026','Primera edición para financiar kits Arduino en unidades educativas.',20.00,40,'2026-10-27 08:49:36.975','2026-11-09 08:49:36.975','FINALIZADA');
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

SET FOREIGN_KEY_CHECKS=1;
