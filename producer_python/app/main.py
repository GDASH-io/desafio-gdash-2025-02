from .scheduler import Scheduler

def main():
    scheduler = Scheduler()
    scheduler.start_scheduler(60)

if __name__ == "__main__":
    main()